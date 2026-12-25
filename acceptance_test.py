#!/usr/bin/env python3
"""Integrated Playwright acceptance test suite for Starfarer's Charter (390x844)."""

import argparse
import functools
import http.server
import json
import math
import os
import socketserver
import sys
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server(root_dir: Path):
    handler = functools.partial(QuietHandler, directory=str(root_dir))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def launch_browser(p):
    try:
        return p.chromium.launch(headless=True)
    except Exception:
        cache_dir = Path.home() / ".cache" / "ms-playwright"
        for pattern in (
            "chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell",
            "chromium-*/chrome-linux64/chrome",
        ):
            matches = sorted(cache_dir.glob(pattern), reverse=True)
            if matches:
                return p.chromium.launch(headless=True, executable_path=str(matches[0]))
        raise


def run_suite(root_dir: Path, screenshot_path: Path, results_path: Path) -> dict:
    httpd, port = start_server(root_dir)
    url = f"http://127.0.0.1:{port}/index.html"
    console_errors = []
    page_errors = []
    checks = []
    suite_error = None

    def record(name: str, passed: bool, detail: str = ""):
        checks.append({"name": name, "passed": bool(passed), "detail": detail})
        status = "PASS" if passed else "FAIL"
        print(f"[{status}] {name}" + (f" — {detail}" if detail else ""))
        if not passed:
            raise AssertionError(f"Check failed: {name} ({detail})")

    try:
        with sync_playwright() as p:
            browser = launch_browser(p)
            context = browser.new_context(
                viewport={"width": 390, "height": 844},
                has_touch=True,
                is_mobile=True,
                device_scale_factor=2,
            )
            page = context.new_page()
            page.on(
                "console",
                lambda msg: console_errors.append(msg.text)
                if msg.type == "error"
                else None,
            )
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            def state():
                return page.evaluate("() => window.__GAME__.getState()")

            def set_pos(x: float, y: float):
                ok = page.evaluate("([x, y]) => window.__GAME__.setPos(x, y)", [x, y])
                if not ok:
                    raise RuntimeError(f"setPos({x}, {y}) failed (mode={state()['mode']})")
                page.wait_for_timeout(120)

            def open_land():
                page.click("#btn-land")
                page.wait_for_selector("#overlay-card.open", timeout=4000)

            def win_current_battle(label: str, max_iters: int = 120):
                for _ in range(max_iters):
                    if state()["mode"] != "battle" or page.locator("#continue").is_visible():
                        break
                    alive_enemies = [
                        e for e in page.evaluate("() => window.__GAME__.getEnemies()") if e["hull"] > 0
                    ]
                    if alive_enemies:
                        e0 = alive_enemies[0]
                        page.mouse.click(195 + e0["x"], 422 + e0["y"])
                    if state()["mode"] != "battle" or page.locator("#continue").is_visible():
                        break
                    page.evaluate("() => document.getElementById('btn-fire')?.click()")
                    page.wait_for_timeout(250)
                if not page.locator("#continue").is_visible():
                    st_dbg = state()
                    raise AssertionError(
                        f"{label} did not finish: mode={st_dbg['mode']}, "
                        f"enemies={page.evaluate('() => window.__GAME__.getEnemies()')}, "
                        f"fleet={st_dbg['fleet']}, "
                        f"console_errors={console_errors}, page_errors={page_errors}"
                    )
                page.wait_for_selector("#continue", timeout=5000)

            def complete_deck_at_current_planet(verify_deltas=False, expected_echo_indices=None):
                expected_echo_indices = expected_echo_indices or set()
                idx = 0
                while True:
                    mode_now = state()["mode"]
                    if mode_now == "port":
                        break
                    if not page.locator("#overlay-card.open").is_visible():
                        break
                    if page.locator("#depart-port").is_visible():
                        break
                    if idx in expected_echo_indices:
                        banner_visible = page.locator("#card-body .delayed-banner").is_visible()
                        record(
                            f"kepler_card_{idx+1}_flag_consequence",
                            banner_visible,
                            "delayed-banner visible from earlier flag",
                        )
                    before = state()
                    reply_btn = page.locator("#card-body [data-reply]:not([disabled])").first
                    reply_btn.click()
                    page.wait_for_selector("#continue", timeout=3000)
                    if verify_deltas:
                        after = state()
                        pills = page.locator("#card-body .delta-pill").all_inner_texts()
                        for pill in pills:
                            parts = pill.strip().split(" ", 1)
                            if len(parts) == 2:
                                val = int(parts[0].replace("+", ""))
                                label = parts[1]
                                if label == "Credits":
                                    assert after["credits"] - before["credits"] == val, (
                                        f"Credits mismatch: {after['credits'] - before['credits']} != {val}"
                                    )
                                elif label == "Glory":
                                    assert after["glory"] - before["glory"] == val, (
                                        f"Glory mismatch: {after['glory'] - before['glory']} != {val}"
                                    )
                                elif label == "Hull":
                                    assert after["fleet"][0]["hull"] - before["fleet"][0]["hull"] == val, (
                                        f"Hull mismatch: {after['fleet'][0]['hull'] - before['fleet'][0]['hull']} != {val}"
                                    )
                        assert int(page.inner_text("#hud-credits")) == after["credits"]
                        assert int(page.inner_text("#hud-glory")) == after["glory"]
                    page.click("#continue")
                    page.wait_for_timeout(100)
                    idx += 1
                return idx

            def jump_gate(direction: str):
                if direction == "east":
                    set_pos(585, 0)
                    page.keyboard.down("ArrowRight")
                    page.wait_for_function(
                        "() => window.__GAME__.getState().sector > 0 || window.__GAME__.getState().ship.x > 610",
                        timeout=4000,
                    )
                    # Keep holding briefly if needed for sector transition
                    start_sec = state()["sector"]
                    for _ in range(25):
                        if state()["sector"] != start_sec:
                            break
                        page.wait_for_timeout(80)
                    page.keyboard.up("ArrowRight")
                else:
                    set_pos(-585, 0)
                    page.keyboard.down("ArrowLeft")
                    start_sec = state()["sector"]
                    for _ in range(25):
                        if state()["sector"] != start_sec:
                            break
                        page.wait_for_timeout(80)
                    page.keyboard.up("ArrowLeft")
                page.wait_for_timeout(120)

            # 1. Boot, layout, touch targets, initial stats
            page.goto(url, wait_until="domcontentloaded")
            page.wait_for_function("() => Boolean(window.__GAME__)", timeout=5000)
            page.wait_for_selector("#overlay-briefing.open", timeout=3000)

            no_hscroll = page.evaluate(
                "() => document.documentElement.scrollWidth <= window.innerWidth"
            )
            record("no_horizontal_scroll", no_hscroll, "scrollWidth <= innerWidth at 390x844")

            touch_ok = page.evaluate(
                """() => {
                    const ids = ['btn-land', 'btn-fire', 'joystick-pad', 'btn-fleet', 'btn-menu'];
                    return ids.every(id => {
                        const r = document.getElementById(id).getBoundingClientRect();
                        return r.width >= 44 && r.height >= 44;
                    });
                }"""
            )
            record("touch_targets_44px", touch_ok, "Primary controls >= 44x44px")

            page.click("#btn-start-game")
            page.wait_for_function(
                "() => !document.getElementById('overlay-briefing').classList.contains('open')",
                timeout=3000,
            )
            st0 = state()
            record(
                "initial_state",
                st0["credits"] == 150
                and st0["glory"] == 2
                and st0["fleet"][0]["hull"] == 100
                and st0["sector"] == 0
                and st0["mode"] == "flight",
                f"cr={st0['credits']} gl={st0['glory']} hull={st0['fleet'][0]['hull']}",
            )

            # 2. Joystick drive + release glide + active gameplay screenshot
            pad_box = page.locator("#joystick-pad").bounding_box()
            cx = pad_box["x"] + pad_box["width"] / 2
            cy = pad_box["y"] + pad_box["height"] / 2
            page.mouse.move(cx, cy)
            page.mouse.down()
            page.mouse.move(cx + 42, cy - 10, steps=6)
            page.wait_for_timeout(450)
            st_drive = state()
            speed_during = math.hypot(st_drive["ship"]["vx"], st_drive["ship"]["vy"])
            dist_moved = math.hypot(st_drive["ship"]["x"], st_drive["ship"]["y"])

            # Capture active gameplay screenshot during flight
            screenshot_path.parent.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(screenshot_path))

            page.mouse.up()
            page.wait_for_timeout(700)
            st_glide = state()
            speed_after = math.hypot(st_glide["ship"]["vx"], st_glide["ship"]["vy"])
            record(
                "joystick_drive_and_release",
                dist_moved > 5 and speed_during > 10 and speed_after < speed_during,
                f"moved={dist_moved:.1f}, speed_during={speed_during:.1f}, speed_after={speed_after:.1f}",
            )

            # 3. Gate jump east (0 -> 1) and return west (1 -> 0)
            jump_gate("east")
            st_s1 = state()
            hud_sec1 = page.locator("#hud-sector-name").text_content()
            jump_gate("west")
            st_s0 = state()
            hud_sec0 = page.locator("#hud-sector-name").text_content()
            record(
                "gate_jump_and_return",
                st_s1["sector"] == 1
                and hud_sec1 == "Veyra Drift"
                and st_s0["sector"] == 0
                and hud_sec0 == "Kepler Sector",
                f"east->{hud_sec1}({st_s1['sector']}), west->{hud_sec0}({st_s0['sector']})",
            )

            # 4. Gated choice disabled when Glory < 4, then enabled after gaining Glory
            set_pos(330, -460)  # e05: Unregistered contact (reply 1 Needs Glory 4)
            open_land()
            disabled_btn = page.locator('#card-body [data-reply="1"]')
            is_disabled = disabled_btn.is_disabled()
            gate_text = disabled_btn.inner_text()
            before_gated = state()
            page.evaluate(
                "() => document.querySelector('#card-body [data-reply=\"1\"]')?.click()"
            )
            after_disabled_click = state()
            record(
                "gated_choice_disabled",
                is_disabled
                and "Needs Glory 4" in gate_text
                and after_disabled_click["credits"] == before_gated["credits"]
                and after_disabled_click["glory"] == before_gated["glory"],
                gate_text.replace("\n", " "),
            )
            page.click('#card-body [data-reply="0"]')
            page.click("#continue")
            page.wait_for_timeout(100)

            # 5. Kepler Reach: >= 5 cards, gated choice, deltas match HUD, flag consequence
            set_pos(260, -180)
            open_land()
            # Card 1 has Needs Credits 25 (currently enabled since credits=150)
            kepler_cards = complete_deck_at_current_planet(
                verify_deltas=True, expected_echo_indices={2, 5}
            )
            record(
                "kepler_reach_cards_and_deltas",
                kepler_cards >= 5 and page.locator("#depart-port").is_visible(),
                f"cards_completed={kepler_cards}, port_visible={page.locator('#depart-port').is_visible()}",
            )

            # Accept Kepler -> Tinker contract while at Kepler port
            accept_btn = page.locator('[data-offer="contract:accept:c_kepler_tinker"]')
            if accept_btn.is_visible():
                accept_btn.click()
                page.wait_for_selector("#continue", timeout=3000)
                page.click("#continue")
                page.wait_for_timeout(100)
            page.click("#depart-port")
            page.wait_for_timeout(100)

            # 6. Skirmish retreat + skirmish win pays
            set_pos(0, 580)
            open_land()
            page.click("#battle-join")
            page.wait_for_function(
                "() => window.__GAME__.getState().mode === 'battle'", timeout=3000
            )
            enemies_init = page.evaluate("() => window.__GAME__.getEnemies()")
            assert len(enemies_init) == 2
            page.wait_for_timeout(250)
            page.click("#btn-retreat")
            page.wait_for_selector("#continue", timeout=3000)
            retreat_title = page.inner_text("#card-body .card-title")
            page.click("#continue")
            record(
                "battle_retreat",
                retreat_title == "Retreat" and state()["mode"] == "flight",
                retreat_title,
            )

            # Now win skirmish0
            set_pos(0, 580)
            open_land()
            page.click("#battle-join")
            page.wait_for_function(
                "() => window.__GAME__.getState().mode === 'battle'", timeout=3000
            )
            before_skirmish = state()
            hull_dropped = False
            for _ in range(40):
                if state()["mode"] != "battle":
                    break
                enemies_now = page.evaluate("() => window.__GAME__.getEnemies()")
                if any(e["hull"] < 72 for e in enemies_now):
                    hull_dropped = True
                # Tap first alive enemy near center-top
                page.mouse.click(195 - 94, 422 - 120)
                page.click("#btn-fire")
                page.wait_for_timeout(350)
            page.wait_for_selector("#continue", timeout=5000)
            win_title = page.inner_text("#card-body .card-title")
            after_skirmish = state()
            record(
                "skirmish_win_pays",
                win_title == "Raiders driven off"
                and hull_dropped
                and after_skirmish["credits"] > before_skirmish["credits"]
                and after_skirmish["glory"] > before_skirmish["glory"],
                f"credits +{after_skirmish['credits'] - before_skirmish['credits']}, glory +{after_skirmish['glory'] - before_skirmish['glory']}",
            )
            page.click("#continue")

            # 7. Earn extra credits via skirmish1 in Veyra Drift so we can buy upgrade + 2 escorts
            jump_gate("east")
            set_pos(0, 580)
            open_land()
            page.click("#battle-join")
            page.wait_for_function(
                "() => window.__GAME__.getState().mode === 'battle'", timeout=3000
            )
            win_current_battle("skirmish1")
            page.click("#continue")
            jump_gate("west")

            # 8. Tinker's Yard: turn in contract, upgrade purchase, 2 escorts, 4th-ship block
            set_pos(-310, -250)
            open_land()
            complete_deck_at_current_planet(verify_deltas=False)
            assert page.locator("#depart-port").is_visible()

            # Turn in contract c_kepler_tinker (+180 Cr)
            turnin_btn = page.locator('[data-offer="contract:turnin:c_kepler_tinker"]')
            if turnin_btn.is_visible():
                turnin_btn.click()
                page.wait_for_selector("#continue", timeout=3000)
                page.click("#continue")

            # Upgrade Hull (50 Cr)
            before_upg = state()
            page.click('[data-offer="upgrade:hull"]')
            page.wait_for_selector("#continue", timeout=3000)
            after_upg = state()
            record(
                "shipyard_upgrade_purchase",
                after_upg["fleet"][0]["maxHull"] == before_upg["fleet"][0]["maxHull"] + 15
                and before_upg["credits"] - after_upg["credits"] == 50,
                f"maxHull {before_upg['fleet'][0]['maxHull']} -> {after_upg['fleet'][0]['maxHull']}",
            )
            page.click("#continue")

            # Buy 1st escort (Sparrow Scout, 180 Cr)
            before_esc1 = state()
            page.click('[data-offer="escort"]')
            page.wait_for_selector("#continue", timeout=3000)
            after_esc1 = state()
            record(
                "shipyard_escort_purchase",
                len(after_esc1["fleet"]) == 2
                and before_esc1["credits"] - after_esc1["credits"] == 180,
                f"fleet={len(after_esc1['fleet'])}/3",
            )
            page.click("#continue")

            # If credits < 180 for 2nd escort, do e00 (+35) or skirmish2 (+90) in sector 2
            if state()["credits"] < 180:
                page.click("#depart-port")
                jump_gate("east")
                jump_gate("east")
                set_pos(0, 580)
                open_land()
                page.click("#battle-join")
                page.wait_for_function(
                    "() => window.__GAME__.getState().mode === 'battle'", timeout=3000
                )
                win_current_battle("skirmish2")
                page.click("#continue")
                jump_gate("west")
                jump_gate("west")
                set_pos(-310, -250)
                open_land()

            # Buy 2nd escort -> Fleet 3/3 and verify 4th-ship block
            page.click('[data-offer="escort"]')
            page.wait_for_selector("#continue", timeout=3000)
            page.click("#continue")
            escort_btn_3 = page.locator('[data-offer="escort"]')
            blocked_4th = escort_btn_3.is_disabled()
            blocked_txt = escort_btn_3.inner_text()
            record(
                "fourth_ship_blocked",
                len(state()["fleet"]) == 3
                and blocked_4th
                and "3/3" in blocked_txt,
                blocked_txt.replace("\n", " "),
            )
            # Ensure flagship is repaired before patrol battle
            if state()["fleet"][0]["hull"] < state()["fleet"][0]["maxHull"]:
                rep_btn = page.locator('[data-offer="repair:0"]')
                if rep_btn.is_visible() and not rep_btn.is_disabled():
                    rep_btn.click()
                    page.wait_for_selector("#continue", timeout=3000)
                    page.click("#continue")
            page.click("#depart-port")

            # 9. Patrol battle join + win pays + repair dock
            set_pos(0, -560)
            open_land()
            page.click("#battle-join")
            page.wait_for_function(
                "() => window.__GAME__.getState().mode === 'battle'", timeout=3000
            )
            patrol_enemies = page.evaluate("() => window.__GAME__.getEnemies()")
            assert len(patrol_enemies) == 3
            before_patrol = state()
            win_current_battle("patrol0")
            patrol_title = page.inner_text("#card-body .card-title")
            after_patrol = state()
            record(
                "patrol_battle_join_win",
                patrol_title == "Raiders driven off"
                and after_patrol["credits"] > before_patrol["credits"]
                and after_patrol["glory"] > before_patrol["glory"],
                f"credits +{after_patrol['credits'] - before_patrol['credits']}, glory +{after_patrol['glory'] - before_patrol['glory']}",
            )
            page.click("#continue")

            # Repair dock check (repair any damaged ship, or verify repair offer state)
            set_pos(-310, -250)
            open_land()
            damaged_idx = next(
                (
                    i
                    for i, sh in enumerate(state()["fleet"])
                    if sh["hull"] < sh["maxHull"]
                ),
                None,
            )
            if damaged_idx is not None:
                before_rep = state()
                page.click(f'[data-offer="repair:{damaged_idx}"]')
                page.wait_for_selector("#continue", timeout=3000)
                after_rep = state()
                record(
                    "repair_dock",
                    after_rep["fleet"][damaged_idx]["hull"]
                    == after_rep["fleet"][damaged_idx]["maxHull"]
                    and after_rep["credits"] < before_rep["credits"],
                    f"ship {damaged_idx} repaired to {after_rep['fleet'][damaged_idx]['hull']}",
                )
                page.click("#continue")
            else:
                rep0 = page.locator('[data-offer="repair:0"]')
                record(
                    "repair_dock",
                    rep0.is_visible() and rep0.is_disabled(),
                    "Flagship at full hull; repair offer properly disabled",
                )
            page.click("#depart-port")

            # 10. All 9 planets land
            landed_planets = ["kepler", "tinker"]
            # Vespera (sector 0)
            set_pos(110, 340)
            open_land()
            landed_planets.append("vespera")
            page.click("#btn-depart-top")
            # Sector 1: Lumen, Spindle, Mere
            jump_gate("east")
            for pid, px, py in [("lumen", 260, -180), ("spindle", -310, -250), ("mere", 110, 340)]:
                set_pos(px, py)
                open_land()
                landed_planets.append(pid)
                page.click("#btn-depart-top")
            # Sector 2: Ash, Forge, Haven
            jump_gate("east")
            for pid, px, py in [("ash", 260, -180), ("forge", -310, -250), ("haven", 110, 340)]:
                set_pos(px, py)
                open_land()
                landed_planets.append(pid)
                page.click("#btn-depart-top")
            record(
                "all_9_planets_land",
                len(landed_planets) == 9,
                ",".join(landed_planets),
            )

            # 11. Autosave reload restores sector, credits, fleet, flags
            pre_reload = state()
            page.reload(wait_until="domcontentloaded")
            page.wait_for_function("() => Boolean(window.__GAME__)", timeout=5000)
            post_reload = state()
            record(
                "autosave_reload",
                post_reload["sector"] == pre_reload["sector"]
                and post_reload["credits"] == pre_reload["credits"]
                and len(post_reload["fleet"]) == len(pre_reload["fleet"])
                and post_reload["flags"] == pre_reload["flags"],
                f"sector={post_reload['sector']}, cr={post_reload['credits']}, fleet={len(post_reload['fleet'])}",
            )

            # 12. Ending review & New Game reset
            page.click("#btn-menu")
            page.wait_for_selector("#overlay-menu.open", timeout=3000)
            page.click("#menu-review")
            page.wait_for_selector("#overlay-card.open", timeout=3000)
            ending_text = page.inner_text("#card-body")
            record(
                "charter_ending_review",
                "What decided it:" in ending_text,
                "Ending epilogue and decision reason rendered",
            )
            page.click("#ending-new")
            page.wait_for_selector("#overlay-briefing.open", timeout=3000)
            reset_st = state()
            record(
                "new_game_reset",
                reset_st["credits"] == 150
                and reset_st["glory"] == 2
                and len(reset_st["fleet"]) == 1
                and reset_st["sector"] == 0
                and len(reset_st["contracts"]) == 0,
                f"cr={reset_st['credits']}, gl={reset_st['glory']}, fleet={len(reset_st['fleet'])}",
            )

            browser.close()

        record(
            "no_console_or_page_errors",
            len(console_errors) == 0 and len(page_errors) == 0,
            f"console={len(console_errors)}, page={len(page_errors)}",
        )
    except Exception as error:
        # Fail closed, but always leave a machine-readable artifact. Keep the
        # original failed check as the primary failure when record() raised it.
        suite_error = f"{type(error).__name__}: {error}"
        if not checks or checks[-1].get("passed", True):
            checks.append({
                "name": "suite_completed_without_unhandled_error",
                "passed": False,
                "detail": suite_error,
            })
        if (console_errors or page_errors) and not any(
            check["name"] == "no_console_or_page_errors" for check in checks
        ):
            checks.append({
                "name": "no_console_or_page_errors",
                "passed": False,
                "detail": f"console={len(console_errors)}, page={len(page_errors)}",
            })
        print(f"[FAIL] suite_interrupted — {suite_error}")
    finally:
        httpd.shutdown()

    summary = {
        "passed": all(c["passed"] for c in checks),
        "total": len(checks),
        "passed_count": sum(1 for c in checks if c["passed"]),
        "failed_count": sum(1 for c in checks if not c["passed"]),
        "console_errors": console_errors,
        "page_errors": page_errors,
        "screenshot": str(screenshot_path),
        "suite_error": suite_error,
        "complete": suite_error is None,
        "checks": checks,
    }
    if results_path:
        results_path.parent.mkdir(parents=True, exist_ok=True)
        results_path.write_text(json.dumps(summary, indent=2))
    return summary


def main():
    parser = argparse.ArgumentParser(description="Run Starfarer's Charter Playwright acceptance tests.")
    parser.add_argument(
        "--root",
        type=Path,
        default=Path(__file__).resolve().parent,
        help="Site root directory containing index.html",
    )
    parser.add_argument(
        "--screenshot",
        type=Path,
        default=Path("/tmp/starfarers_charter_gameplay.png"),
        help="Path to save active gameplay screenshot",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=Path("/tmp/starfarers_charter_results.json"),
        help="Path to save machine-readable JSON results",
    )
    args = parser.parse_args()
    summary = run_suite(args.root, args.screenshot, args.out)
    print(json.dumps(summary, indent=2))
    sys.exit(0 if summary["passed"] else 1)


if __name__ == "__main__":
    main()
