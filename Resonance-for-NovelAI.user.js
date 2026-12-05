
// ==UserScript==
// @name         Resonance for NovelAI
// @namespace    novelai.resonance
// @version      0.9.4-alpha
// @description  Music. Characters. Memories.
// @author       Adam Sas
// @copyright    2026 Adam Sas
// @license      PolyForm-Noncommercial-1.0.0
// @match        https://novelai.net/*
// @match        https://*.novelai.net/*
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @connect      musicbrainz.org
// @connect      lrclib.net
// @connect      api.setlist.fm
// @noframes
// @run-at       document-idle
// ==/UserScript==

/*
 * Resonance for NovelAI — Tampermonkey
 * Version: 0.7.19-alpha
 * Author: Adam Sas
 * Copyright (c) 2026 Adam Sas. All rights reserved.
 * Support: https://buymeacoffee.com/calagar
 *
 * SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
 *
 * # PolyForm Noncommercial License 1.0.0
 *
 * <https://polyformproject.org/licenses/noncommercial/1.0.0>
 *
 * ## Acceptance
 *
 * In order to get any license under these terms, you must agree
 * to them as both strict obligations and conditions to all
 * your licenses.
 * ## Copyright License
 *
 * The licensor grants you a copyright license for the
 * software to do everything you might do with the software
 * that would otherwise infringe the licensor's copyright
 * in it for any permitted purpose.  However, you may
 * only distribute the software according to [Distribution
 * License](#distribution-license) and make changes or new works
 * based on the software according to [Changes and New Works
 * License](#changes-and-new-works-license).
 * ## Distribution License
 *
 * The licensor grants you an additional copyright license
 * to distribute copies of the software.  Your license
 * to distribute covers distributing the software with
 * changes and new works permitted by [Changes and New Works
 * License](#changes-and-new-works-license).
 * ## Notices
 *
 * You must ensure that anyone who gets a copy of any part of
 * the software from you also gets a copy of these terms or the
 * URL for them above, as well as copies of any plain-text lines
 * beginning with `Required Notice:` that the licensor provided
 * with the software.  For example:
 *
 * > Required Notice: Copyright Yoyodyne, Inc. (http://example.com)
 * ## Changes and New Works License
 *
 * The licensor grants you an additional copyright license to
 * make changes and new works based on the software for any
 * permitted purpose.
 *
 * ## Patent License
 *
 * The licensor grants you a patent license for the software that
 * covers patent claims the licensor can license, or becomes able
 * to license, that you would infringe by using the software.
 *
 * ## Noncommercial Purposes
 *
 * Any noncommercial purpose is a permitted purpose.
 * ## Personal Uses
 *
 * Personal use for research, experiment, and testing for
 * the benefit of public knowledge, personal study, private
 * entertainment, hobby projects, amateur pursuits, or religious
 * observance, without any anticipated commercial application,
 * is use for a permitted purpose.
 * ## Noncommercial Organizations
 *
 * Use by any charitable organization, educational institution,
 * public research organization, public safety or health
 * organization, environmental protection organization,
 * or government institution is use for a permitted purpose
 * regardless of the source of funding or obligations resulting
 * from the funding.
 *
 * ## Fair Use
 *
 * You may have "fair use" rights for the software under the
 * law. These terms do not limit them.
 * ## No Other Rights
 *
 * These terms do not allow you to sublicense or transfer any of
 * your licenses to anyone else, or prevent the licensor from
 * granting licenses to anyone else.  These terms do not imply
 * any other licenses.
 * ## Patent Defense
 *
 * If you make any written claim that the software infringes or
 * contributes to infringement of any patent, your patent license
 * for the software granted under these terms ends immediately. If
 * your company makes such a claim, your patent license ends
 * immediately for work on behalf of your company.
 * ## Violations
 *
 * The first time you are notified in writing that you have
 * violated any of these terms, or done anything with the software
 * not covered by your licenses, your licenses can nonetheless
 * continue if you come into full compliance with these terms,
 * and take practical steps to correct past violations, within
 * 32 days of receiving notice.  Otherwise, all your licenses
 * end immediately.
 * ## No Liability
 *
 * ***As far as the law allows, the software comes as is, without
 * any warranty or condition, and the licensor will not be liable
 * to you for any damages arising out of these terms or the use
 * or nature of the software, under any kind of legal claim.***
 * ## Definitions
 *
 * The **licensor** is the individual or entity offering these
 * terms, and the **software** is the software the licensor makes
 * available under these terms.
 *
 * **You** refers to the individual or entity agreeing to these
 * terms.
 * **Your company** is any legal entity, sole proprietorship,
 * or other kind of organization that you work for, plus all
 * organizations that have control over, are under the control of,
 * or are under common control with that organization.  **Control**
 * means ownership of substantially all the assets of an entity,
 * or the power to direct its management and policies by vote,
 * contract, or otherwise.  Control can be direct or indirect.
 * **Your licenses** are all the licenses granted to you for the
 * software under these terms.
 *
 * **Use** means anything you do with the software requiring one
 * of your licenses.
 */

((initialize) => {

    const launchState = {
        open: null,
        error: ""
    };

    const showError = error => window.alert(
        "Resonance 0.7.19-alpha: " +
        String(error?.message || error)
    );

    try {

        if (typeof GM_registerMenuCommand === "function") {

            GM_registerMenuCommand(
                "Open Resonance 0.7.19-alpha",
                () => {

                    try {

                        if (launchState.error) {
                            throw new Error(launchState.error);
                        }

                        if (!launchState.open) {
                            throw new Error("The script has not finished starting.");
                        }

                        launchState.open();

                    } catch (error) {

                        showError(error);
                    }
                }
            );
        }

    } catch (error) {

        console.error("[RES MENU]", error);
    }

    try {

        initialize(launchState);

    } catch (error) {

        launchState.error = String(error?.message || error);
        console.error("[RES START]", error);
    }

})((launchState) => {

    "use strict";

    const VERSION = "0.9.4-alpha";
    const MAX_PARTICIPANTS = 20;

    const SEND = 'button[aria-label="Send"]';

    const INPUT =
        'input[placeholder="What do you want to do?" i], ' +
        'textarea[placeholder="What do you want to do?" i], ' +
        'input[aria-label="What do you want to do?" i], ' +
        'textarea[aria-label="What do you want to do?" i]';

    const ACTION_INPUT = INPUT + ", " +
        'input[placeholder="What do you want to say?" i], ' +
        'textarea[placeholder="What do you want to say?" i], ' +
        'input[aria-label="What do you want to say?" i], ' +
        'textarea[aria-label="What do you want to say?" i]';

    const START = "RES_SYNC_BEGIN:";
    const END = ":RES_SYNC_END";

    if (document.querySelector("#res-root")) {
        throw new Error(
            "The Resonance launcher ID is already present. Reload NovelAI and keep one enabled copy of the script."
        );
    }

    const modes = {
        solo: "Solo performance",
        duet: "Duet",
        band: "Band / group performance",
        choir: "Choir",
        instrumental: "Instrumental",
        acoustic: "Singing with acoustic guitar",
        electric: "Singing with electric guitar",
        piano: "Singing with piano",
        voice: "Unaccompanied singing",
        hum: "Humming",
        radio: "Car radio / radio",
        along: "Singing along",
        headphones: "Headphones",
        speakers: "Speakers",
        internal: "Music in the mind",
        soundtrack: "Cinematic soundtrack",
        dj: "DJ set / track transition",
        dance: "Dance floor",
        karaoke: "Karaoke",
        rehearsal: "Rehearsal / soundcheck",
        concert: "Live concert",
        ceremony: "Ceremony / procession",
        festival: "Festival performance"
    };

    const sceneHints = {
        dj: "The selected track is the one you play next. Add the outgoing track below to describe a transition.",
        dance: "Describe where the music comes from and who chooses to dance.",
        karaoke: "Assign a singer if you want one. The selected song can have a backing track.",
        rehearsal: "Describe the part being practiced or the sound the group is checking.",
        concert: "Set the venue and the roles of the performers or audience.",
        ceremony: "Use the music to accompany the established ritual or procession.",
        festival: "Choose a festival and stage, then set up the performers for your scene."
    };

    const roles = [
        "Lead vocals",
        "Vocals",
        "Backing vocals",
        "Vocals & acoustic guitar",
        "Vocals & electric guitar",
        "Vocals & piano",
        "Acoustic guitar",
        "Electric guitar",
        "Bass guitar",
        "Piano",
        "Keyboard",
        "Drums",
        "Violin",
        "Cello",
        "Flute",
        "Harp",
        "Percussion",
        "Conductor",
        "DJ",
        "MC",
        "Sound engineer",
        "Trumpet",
        "Saxophone",
        "Clarinet",
        "Accordion",
        "Organ",
        "Synthesizer",
        "Turntables",
        "Other"
    ];
    const skillLevels = { "": "Use story context", beginner: "Beginner", intermediate: "Intermediate",
        advanced: "Advanced", professional: "Professional" };
    const fameLevels = { "": "Use story context", unknown: "Unknown", local: "Locally known",
        national: "Nationally known", world: "World star" };
    const festivalFields = ["name", "date", "venue", "stage", "slot", "billing"];

    let characters = [];
    let categories = [];
    let selected = null;
    let story = storyId();
    let syncedAt = 0;
    let changedAt = 0;
    let searchRevision = 0;
    let lyricsRevision = 0;
    let lyricsTask = null;
    let searchTimer;
    let variants = [];
    let busy = false;
    let mountedToolbar = null;
    let queue = Promise.resolve();
    let nextRequest = 0;
    let festivalRecord = null;
    let festivalRevision = 0;
    let artistRevision = 0;
    let setlistRevision = 0;
    const SETLIST_KEY = "resonance.setlist.api-key";

    const searchCache = new Map();
    const lyricsCache = new Map();

    const $ = id =>
        document.getElementById(`res-${id}`);

    function normalize(value) {

        return String(value || "")
            .normalize("NFKD")
            .replace(/\p{M}/gu, "")
            .toLowerCase()
            .replace(/[^\p{L}\p{N}]+/gu, " ")
            .trim();
    }

    function words(value) {

        return normalize(value)
            .split(/\s+/)
            .filter(Boolean);
    }

    function el(tag, text, className) {

        const node = document.createElement(tag);

        if (text !== undefined) {
            node.textContent = text;
        }

        if (className) {
            node.className = className;
        }

        return node;
    }

    function visible(node) {

        if (!node || !node.isConnected) return false;

        const rect = node.getBoundingClientRect();
        const style = getComputedStyle(node);

        return rect.width > 0 &&
            rect.height > 0 &&
            style.display !== "none" &&
            style.visibility !== "hidden";
    }

    function storyId() {

        const url = new URL(location.href);

        return url.searchParams.get("id") ||
            url.pathname + url.search + url.hash;
    }

    function findSend() {

        return [...document.querySelectorAll(SEND)]
            .find(visible) ||
            [...document.querySelectorAll("button")]
                .find(button =>
                    !panel.contains(button) &&
                    !root.contains(button) &&
                    visible(button) &&
                    [
                        button.getAttribute("aria-label"),
                        button.getAttribute("title"),
                        button.textContent
                    ].some(label => normalize(label) === "send")
                );
    }

    function findInput() {

        return [...document.querySelectorAll(INPUT)]
            .find(node =>
                visible(node) &&
                !node.disabled &&
                !node.readOnly &&
                normalize(node.getAttribute("placeholder") ||
                    node.getAttribute("aria-label")) !== "what do you want to say"
            );
    }

    function isStoryOpen() {

        const url = new URL(location.href);

        if (!/^\/stories(?:\/|$)/.test(url.pathname)) {
            return false;
        }

        return !!url.searchParams.get("id")?.trim() ||
            [...document.querySelectorAll(ACTION_INPUT)].some(visible) &&
            !!findSend();
    }

    function findActionInput() {

        return [...document.querySelectorAll(ACTION_INPUT)].find(node =>
            visible(node) && !node.disabled && !node.readOnly
        );
    }

    function findDoSwitch() {

        return [...document.querySelectorAll(
            'button[aria-label="Switch to DO mode"]'
        )].find(node => visible(node) && !node.disabled);
    }

    async function ensureDoInput(currentStory) {

        const current = findActionInput();

        if (!current) {
            throw new Error("Wait for the Text Adventure action field to become available.");
        }

        const previousValue = current.value;

        if (previousValue.trim() && !confirm("Replace existing NovelAI input?")) {
            return null;
        }

        if (!findInput()) {

            const switchMode = findDoSwitch();

            if (!switchMode) {
                throw new Error("The DO mode control is not available yet.");
            }

            status("action-status", "Switching NovelAI to DO mode…");
            switchMode.click();
        }

        const deadline = Date.now() + 2500;

        while (Date.now() < deadline) {

            if (storyId() !== currentStory || !isStoryOpen()) {
                throw new Error("Story changed. Insert again in the intended story.");
            }

            const input = findInput();

            if (input) {

                if (
                    input.value.trim() && input.value !== previousValue &&
                    !confirm("The NovelAI input changed. Replace it?")
                ) return null;

                return input;
            }

            await new Promise(resolve => setTimeout(resolve, 25));
        }

        throw new Error("NovelAI did not switch to DO mode. Select DO, then try Insert again.");
    }

    function releaseToolbar(toolbar) {

        delete toolbar.dataset.resonanceInline;
        toolbar.querySelectorAll('[data-resonance-group="true"]')
            .forEach(node => delete node.dataset.resonanceGroup);
    }

    function mountInToolbar() {

        const viewport = window.visualViewport;
        const left = viewport?.offsetLeft || 0;
        const top = viewport?.offsetTop || 0;
        const right = left + (viewport?.width || innerWidth);
        const bottom = top + (viewport?.height || innerHeight);

        const toolbar = [...document.querySelectorAll(
            ".conversation-controls"
        )].find(node => {

            const rect = node.getBoundingClientRect();

            return visible(node) &&
                rect.right > left && rect.left < right &&
                rect.bottom > top && rect.top < bottom &&
                !!node.querySelector('[aria-label="Switch to DO mode"]') &&
                !!node.querySelector('[aria-label="Switch to SAY mode"]');
        });

        if (!toolbar) {

            if (mountedToolbar) {
                releaseToolbar(mountedToolbar);
                mountedToolbar = null;
            }

            if (root.parentElement !== document.body) {
                document.body.appendChild(root);
            }

            return null;
        }

        if (mountedToolbar && mountedToolbar !== toolbar) {
            releaseToolbar(mountedToolbar);
        }

        mountedToolbar = toolbar;

        const say = toolbar.querySelector('[aria-label="Switch to SAY mode"]');
        const group = say.parentElement;

        toolbar.dataset.resonanceInline = "true";

        // The mobile toolbar nests SAY and Retry inside another flex group.
        // Keep the launcher beside SAY in both native toolbar structures.
        group.dataset.resonanceGroup = "true";

        if (
            root.parentElement !== group ||
            say.nextElementSibling !== root
        ) {
            group.insertBefore(root, say.nextSibling);
        }

        return toolbar;
    }

    function fitToolbar(toolbar) {

        root.dataset.compact = "false";

        if (!toolbar.querySelector(':scope > .undo-redo')) {
            root.dataset.compact = "true";
            return;
        }

        const style = getComputedStyle(toolbar);
        const children = [...toolbar.children];
        const required = children
            .reduce((width, node) => {

                const bounds = node.getBoundingClientRect();
                const spacing = getComputedStyle(node);

                return width + Math.max(bounds.width, node.scrollWidth) +
                    (parseFloat(spacing.marginLeft) || 0) +
                    (parseFloat(spacing.marginRight) || 0);
            }, 0) +
            (parseFloat(style.columnGap) || 0) * (children.length - 1);

        const available = toolbar.clientWidth -
            (parseFloat(style.paddingLeft) || 0) -
            (parseFloat(style.paddingRight) || 0);
        if (required > available + 1) {
            root.dataset.compact = "true";
        }
    }

    function ready() {

        return isStoryOpen() &&
            !!findSend() &&
            !!findInput();
    }

    function cacheSet(cache, key, value) {

        if (cache.size >= 100) {
            cache.delete(cache.keys().next().value);
        }

        cache.set(key, value);
    }

    function request(url, headers = {}) {

        return new Promise((resolve, reject) => {

            GM_xmlhttpRequest({

                method: "GET",
                url,
                anonymous: true,
                timeout: 20000,

                headers: {
                    Accept: "application/json",
                    ...headers
                },

                onload(result) {

                    if (
                        result.status < 200 ||
                        result.status >= 300
                    ) {

                        reject(
                            new Error(
                                `HTTP ${result.status}`
                            )
                        );

                        return;
                    }

                    try {

                        resolve(
                            JSON.parse(result.responseText)
                        );

                    } catch {

                        reject(
                            new Error("Invalid JSON response")
                        );
                    }
                },

                onerror: () =>
                    reject(new Error("Network error")),

                ontimeout: () =>
                    reject(new Error("Request timeout"))
            });
        });
    }

    function mbRequest(url) {

        const task = queue.then(async () => {

            const wait = Math.max(
                0,
                nextRequest - Date.now()
            );

            if (wait) {

                await new Promise(
                    resolve => setTimeout(resolve, wait)
                );
            }

            nextRequest = Date.now() + 1100;

            return request(url);
        });

        queue = task.catch(() => {});

        return task;
    }

    function distance(a, b) {

        const row = Array.from(
            { length: b.length + 1 },
            (_, i) => i
        );

        for (let i = 1; i <= a.length; i++) {

            let previous = row[0];
            row[0] = i;

            for (let j = 1; j <= b.length; j++) {

                const old = row[j];

                row[j] = Math.min(
                    row[j] + 1,
                    row[j - 1] + 1,
                    previous +
                        (a[i - 1] === b[j - 1] ? 0 : 1)
                );

                previous = old;
            }
        }

        return row[b.length];
    }

    function similarity(a, b) {

        a = normalize(a);
        b = normalize(b);

        if (!a || !b) return 0;
        if (a === b) return 1;

        const aa = [...new Set(words(a))];
        const bb = [...new Set(words(b))];

        const overlap = aa.filter(
            word => bb.includes(word)
        ).length;

        return Math.max(
            overlap / Math.max(aa.length, bb.length),
            1 - distance(a, b) /
                Math.max(a.length, b.length)
        );
    }

    function artist(track) {

        return (track["artist-credit"] || [])
            .map(item =>
                (item.name || item.artist?.name || "") +
                (item.joinphrase || "")
            )
            .join("")
            .trim();
    }

    function fuzzyQuery(query) {

        return words(query)
            .slice(0, 10)
            .map(word => {

                const terms = [];

                for (
                    const field of ["artist", "recording"]
                ) {

                    terms.push(`${field}:${word}^4`);
                    terms.push(`${field}:${word}*^2`);

                    if (word.length >= 4) {
                        terms.push(`${field}:${word}~1`);
                    }
                }

                return `(${terms.join(" OR ")})`;

            }).join(" AND ");
    }

    function rankTrack(track, query) {

        const available = words(
            `${artist(track)} ${track.title}`
        );

        let score = Number(track.score || 0) / 10;

        for (const word of words(query)) {

            score += Math.max(
                -10,
                ...available.map(value => {

                    if (value === word) return 20;
                    if (value.startsWith(word)) return 16;
                    if (value.includes(word)) return 9;

                    const d = distance(value, word);

                    if (word.length >= 4 && d === 1) {
                        return 13;
                    }

                    if (word.length >= 6 && d === 2) {
                        return 7;
                    }

                    return -10;
                })
            );
        }

        return score;
    }

    function duration(seconds) {

        if (!Number.isFinite(seconds) || seconds <= 0) {
            return "";
        }

        const time = Math.round(seconds);

        return `${Math.floor(time / 60)}:${
            String(time % 60).padStart(2, "0")
        }`;
    }

    // ======================================
    // USER INTERFACE
    // ======================================

    const style = el("style");

    style.textContent = `
        [data-res-transport="true"] {
            display:none!important;
        }

        #res-root {
            position:fixed!important;
            width:38px!important;
            height:38px!important;
            z-index:2147483646;
            display:none;
            margin:0!important;
            padding:0!important;
        }

        #res-root:not([data-placement="native-toolbar"]) {
            display:none!important;
        }

        #res-root[data-placement="native-toolbar"] {
            position:static!important;
            display:flex;
            flex:0 0 auto!important;
            width:128px!important;
            height:44px!important;
            align-items:center;
            align-self:center;
            margin:0 4px!important;
        }

        #res-root[data-placement="native-toolbar"] #res-toggle {
            width:128px;
            height:44px;
            gap:6px;
            padding:0 10px;
            font:13px system-ui,sans-serif;
        }

        #res-root[data-placement="native-toolbar"] #res-toggle-label {
            display:inline;
        }

        .conversation-controls[data-resonance-inline="true"] {
            flex:0 0 auto!important;
            flex-wrap:wrap!important;
            height:auto!important;
            min-height:44px;
        }

        .conversation-controls[data-resonance-inline="true"] > * {
            flex-shrink:0!important;
        }

        .conversation-controls[data-resonance-inline="true"]
        [data-resonance-group="true"] {
            flex-wrap:nowrap!important;
            align-items:center!important;
            min-width:max-content!important;
        }

        #res-root[data-placement="native-toolbar"][data-compact="true"],
        #res-root[data-placement="native-toolbar"][data-compact="true"] #res-toggle {
            width:44px!important;
        }

        #res-root[data-placement="native-toolbar"][data-compact="true"] #res-toggle {
            gap:0;
            padding:0;
        }

        #res-root[data-placement="native-toolbar"][data-compact="true"] #res-toggle-label {
            display:none;
        }

        #res-toggle {
            width:38px;
            height:38px;
            display:flex;
            align-items:center;
            justify-content:center;
            border:0;
            border-radius:8px;
            background:#7255b5;
            color:white;
            cursor:pointer;
        }

        #res-toggle-label {
            display:none;
        }

        #res-root[data-floating="true"] {
            width:128px!important;
            height:44px!important;
        }

        #res-root[data-floating="true"] #res-toggle {
            width:128px;
            height:44px;
            gap:6px;
            font:13px system-ui,sans-serif;
        }

        #res-root[data-floating="true"] #res-toggle-label {
            display:inline;
        }

        #res-panel {
            position:fixed;
            box-sizing:border-box;
            display:none;
            width:520px;
            overflow-y:auto;
            overscroll-behavior:contain;
            z-index:2147483647;
            background:#191b2b;
            border:1px solid #45465e;
            border-radius:14px;
            color:#eeeaf8;
            padding:18px;
            box-shadow:0 12px 40px #0008;
            font:13px system-ui,sans-serif;
            text-align:left;
        }

        #res-panel * {
            box-sizing:border-box;
        }

        #res-panel [hidden] {
            display:none!important;
        }

        #res-panel h2 {
            font-size:21px;
            margin:0;
        }

        #res-panel h4 {
            margin:12px 0 8px;
        }

        #res-panel label {
            display:block;
            margin:9px 0 5px;
            color:#cbc6dc;
        }

        #res-panel input:not([type=checkbox]),
        #res-panel textarea,
        #res-panel select {
            width:100%;
            background:#25273a;
            border:1px solid #45465e;
            color:#eeeaf8;
            padding:9px;
            border-radius:7px;
            font:inherit;
            min-width:0;
        }

        #res-panel textarea {
            resize:vertical;
            min-height:85px;
        }

        #res-panel button {
            padding:9px;
            border:0;
            border-radius:7px;
            background:#7255b5;
            color:white;
            cursor:pointer;
            font:inherit;
        }

        #res-panel button:hover {
            background:#9273db;
        }

        #res-panel button:disabled {
            opacity:.5;
            cursor:not-allowed;
        }

        #res-panel .res-row {
            display:flex;
            align-items:center;
            gap:8px;
        }

        #res-panel .res-caption {
            color:#aaa6c1;
            font-size:11px;
            line-height:1.5;
        }

        #res-panel .res-divider {
            height:1px;
            background:#45465e;
            margin:14px 0;
        }

        #res-panel .res-secondary {
            background:#34364b;
        }

        #res-panel .res-remove {
            padding:3px 7px;
            background:transparent;
            color:#d2a6b8;
        }

        #res-panel .res-person {
            padding:10px;
            margin:8px 0;
            border:1px solid #45465e;
            border-radius:8px;
            background:#222437;
        }

        #res-panel .res-performance-profile + .res-performance-profile {
            margin-top:12px;
            padding-top:12px;
            border-top:1px solid #45465e;
        }

        #res-results,
        #res-panel .res-picker {
            display:flex;
            flex-direction:column;
            gap:5px;
            overflow-y:auto;
        }

        #res-results {
            max-height:340px;
        }

        #res-panel .res-picker {
            max-height:220px;
            margin-top:6px;
        }

        #res-panel .res-option {
            flex-shrink:0;
            height:auto;
            width:100%;
            background:#303247;
            white-space:normal;
            overflow-wrap:anywhere;
            text-align:left;
            line-height:1.5;
        }

        #res-panel .res-check {
            display:flex!important;
            align-items:center;
            gap:9px;
            margin:12px 0;
        }

        #res-panel .res-check input {
            appearance:auto!important;
            position:static!important;
            flex:0 0 16px!important;
            width:16px!important;
            height:16px!important;
            margin:0!important;
            accent-color:#9273db;
        }

        #res-panel details {
            margin:10px 0;
        }

        #res-panel summary {
            cursor:pointer;
            color:#bcb2dc;
            padding:6px 0;
        }

        #res-status,
        #res-sync-status,
        #res-lyrics-status,
        #res-action-status {
            color:#aaa6c1;
            font-size:12px;
            margin:8px 0;
            overflow-wrap:anywhere;
        }

        #res-selected {
            padding:12px;
            margin-top:10px;
            border:1px solid #544477;
            border-radius:8px;
            background:#29243e;
        }

        #res-add-performer,
        #res-add-guest,
        #res-add-listener,
        #res-insert {
            width:100%;
            margin-top:6px;
        }

        #res-insert {
            padding:12px!important;
            font-weight:600;
        }

        #res-support-row {
            display:flex;
            justify-content:flex-end;
            margin:10px 0 6px;
        }

        #res-support {
            display:inline-flex;
            align-items:center;
            justify-content:center;
            gap:7px;
            min-height:38px;
            padding:8px 13px;
            border:1px solid #75659a;
            border-radius:7px;
            background:#29243e;
            color:#e2d9f4;
            font:600 14px/1.3 system-ui,sans-serif;
            text-decoration:none;
            white-space:nowrap;
        }

        #res-support svg {
            flex:0 0 19px;
        }

        #res-support:hover {
            background:#39304f;
            border-color:#a38acb;
        }

        #res-support:focus-visible {
            outline:2px solid #c4a9ed;
            outline-offset:3px;
        }

        @media (max-width:600px), (pointer:coarse) {
            #res-support {
                min-height:44px;
            }

            #res-root {
                width:44px!important;
                height:44px!important;
            }

            #res-toggle {
                width:44px;
                height:44px;
                touch-action:manipulation;
            }

            #res-panel {
                padding:14px;
            }

            #res-panel input:not([type=checkbox]),
            #res-panel textarea,
            #res-panel select {
                font-size:16px;
                min-height:44px;
            }

            #res-panel button,
            #res-panel summary {
                min-height:44px;
                touch-action:manipulation;
            }

            #res-panel .res-remove {
                min-width:44px;
            }
        }
    `;

    document.head.appendChild(style);

    const root = el("div");
    root.id = "res-root";

    const toggle = el("button");
    toggle.id = "res-toggle";
    toggle.title = "Resonance";
    toggle.type = "button";
    toggle.setAttribute("aria-label", "Open Resonance");
    toggle.setAttribute("aria-controls", "res-panel");
    toggle.setAttribute("aria-expanded", "false");

    toggle.innerHTML = `
        <svg width="23" height="23"
             viewBox="0 0 24 24"
             fill="none"
             stroke="currentColor"
             stroke-width="1.8"
             stroke-linecap="round">
            <path d="M3 10v4 M6 7v10 M9 4v16
                     M12 8v8 M15 3v18
                     M18 7v10 M21 10v4"/>
        </svg>
        <span id="res-toggle-label">Resonance</span>
    `;

    root.appendChild(toggle);

    const panel = el("div");
    panel.id = "res-panel";

    panel.innerHTML = `
        <div class="res-row">
            <div style="flex:1">
                <h2>Resonance</h2>
                <div class="res-caption">
                    Music. Characters. Memories.
                </div>
                <div class="res-caption">${VERSION}</div>
            </div>
            <button id="res-close"
                class="res-remove"
                aria-label="Close Resonance">×</button>
        </div>

        <div id="res-connection-status"
            class="res-caption"
            role="status"
            hidden></div>

        <div class="res-divider"></div>

        <input id="res-query"
            placeholder="Search artist or song..."
            autocomplete="off">

        <div id="res-status">Search for a song.</div>
        <div id="res-results"></div>
        <div id="res-selected" hidden></div>

        <label>Music mode</label>
        <select id="res-mode"></select>
        <div id="res-mode-hint" class="res-caption"></div>
        <div id="res-dj-details" hidden>
            <label for="res-outgoing-title">Outgoing track title (optional)</label>
            <input id="res-outgoing-title" maxlength="500">
            <label for="res-outgoing-artist">Outgoing track artist (optional)</label>
            <input id="res-outgoing-artist" maxlength="500">
        </div>
        <details id="res-festival-details">
            <summary>Festival & stage</summary>
            <label class="res-check"><input type="checkbox" id="res-festival-enabled"> Use a festival setting</label>
            <label for="res-festival-query">Find a festival edition on MusicBrainz</label>
            <div class="res-row">
                <input id="res-festival-query" maxlength="120" placeholder="Festival name or year">
                <button id="res-festival-search" class="res-secondary">Search</button>
            </div>
            <div id="res-festival-status" class="res-caption" role="status"></div>
            <div id="res-festival-results"></div>
            <label for="res-festival-name">Festival name</label>
            <input id="res-festival-name" maxlength="160" placeholder="Choose a result or enter your own">
            <label for="res-festival-date">Edition date (optional)</label>
            <input id="res-festival-date" maxlength="80" placeholder="2026 or 12–14 June">
            <label for="res-festival-venue">Venue or city (optional)</label>
            <input id="res-festival-venue" maxlength="160">
            <label for="res-festival-stage">Stage (optional)</label>
            <input id="res-festival-stage" maxlength="120" placeholder="Main stage, side stage, club tent">
            <label for="res-festival-slot">Slot in your story (optional)</label>
            <select id="res-festival-slot">
                <option value="">Use story context</option>
                <option>Opening act</option><option>Support act</option><option>Guest appearance</option>
                <option>Headline set</option><option>Closing set</option>
            </select>
            <label for="res-festival-billing">Other performers in your story (optional)</label>
            <input id="res-festival-billing" maxlength="400" placeholder="Names to include in the fictional lineup">
        </details>
        <details>
            <summary>Past concert setlists</summary>
            <button id="res-setlist-key" type="button" class="res-secondary">Set setlist.fm API key</button>
            <div id="res-setlist-key-status" class="res-caption" role="status"></div>
            <label for="res-setlist-artist">Artist</label>
            <input id="res-setlist-artist" maxlength="120" placeholder="Enter a real artist or band">
            <label for="res-setlist-year">Year (optional)</label>
            <input id="res-setlist-year" inputmode="numeric" maxlength="4" placeholder="e.g. 2010">
            <button id="res-setlist-search" class="res-secondary">Find past concerts</button>
            <div id="res-setlist-status" class="res-caption" role="status"></div>
            <div id="res-setlist-results"></div>
        </details>
        <details>
            <summary>Random radio show</summary>
            <div class="res-caption">Optionally cue a random track or DJ announcement in later scenes where a radio is audible.</div>
            <div class="res-row">
                <button id="res-radio-on" class="res-secondary">Turn on</button>
                <button id="res-radio-off" class="res-secondary">Turn off</button>
            </div>
        </details>

        <div class="res-divider"></div>

        <div class="res-row">
            <strong style="flex:1">
                Lorebook characters
            </strong>

            <button id="res-refresh"
                class="res-secondary">
                Refresh
            </button>
        </div>

        <div id="res-sync-status">
            Waiting for characters...
        </div>

        <label>Character category</label>

        <select id="res-filter">
            <option value="characters">
                All detected characters
            </option>
        </select>

        <h4>Participants / performers</h4>
        <div id="res-performers"></div>

        <button id="res-add-performer"
            class="res-secondary">
            + Add participant
        </button>
        <button id="res-add-guest" class="res-secondary">
            + Add guest performer
        </button>
        <details>
            <summary>Find a real artist</summary>
            <div class="res-row">
                <input id="res-artist-query" maxlength="120" placeholder="Artist or stage name" aria-label="Artist or stage name">
                <button id="res-artist-search" class="res-secondary">Search</button>
            </div>
            <div id="res-artist-status" class="res-caption" role="status"></div>
            <div id="res-artist-results"></div>
        </details>

        <h4>Audience / Listeners</h4>
        <div id="res-listeners"></div>

        <button id="res-add-listener"
            class="res-secondary">
            + Add listener
        </button>

        <details>
            <summary>Track details & musical profile</summary>

            <label>Track title</label>
            <input id="res-title">

            <label>Original artist</label>
            <input id="res-artist">

            <label>Album / recording</label>
            <input id="res-album">

            <label>Musical profile</label>
            <textarea id="res-profile"></textarea>
        </details>

        <div class="res-divider"></div>

        <label class="res-check">
            <input type="checkbox"
                id="res-auto-lyrics" checked>
            Automatically include lyrics
        </label>

        <div id="res-lyrics-status">
            No track selected.
        </div>

        <details>
            <summary>Lyrics & recording variants</summary>

            <select id="res-variants" hidden></select>

            <textarea id="res-lyrics"
                placeholder="Lyrics reference..."></textarea>

            <button id="res-reload"
                class="res-secondary">
                Reload lyrics
            </button>

            <div class="res-caption">
                Only include lyrics you are authorized to use.
            </div>
        </details>

        <label class="res-check">
            <input type="checkbox"
                id="res-memory" checked>
            Save musical memory to Lorebook
        </label>

        <div class="res-divider"></div>

        <label>Your action (DO)</label>
        <div class="res-caption">
            Insert switches NovelAI to DO and converts English first-person narration to “you”.
        </div>

        <textarea id="res-action"
            placeholder="Describe your action..."></textarea>

        <button id="res-insert">Insert</button>

        <div id="res-support-row">
            <a id="res-support"
                href="https://buymeacoffee.com/calagar"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Support Resonance on Buy Me a Coffee">
                <svg width="19" height="19" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" stroke-width="1.7"
                    stroke-linecap="round" stroke-linejoin="round"
                    aria-hidden="true">
                    <path d="M4 8h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Z"/>
                    <path d="M16 9h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2"/>
                </svg>
                <span>Buy Me a Coffee</span>
            </a>
        </div>

        <div id="res-action-status" role="status" aria-live="polite"></div>

        <div class="res-caption">
            MusicBrainz · LRCLIB · NovelAI
        </div>

    `;

    document.body.append(root, panel);

    function status(id, text) {
        $(id).textContent = text;
    }

    for (const [value, label] of Object.entries(modes)) {

        const option = el("option", label);
        option.value = value;

        $("mode").appendChild(option);
    }

    function toSecondPerson(text, protectedPhrases = []) {
        const input = String(text);
        const quotes = [];
        let masked = "";
        let token = "\uE000";
        while (input.includes(token)) token += "\uE000";
        const pairs = { '"': '"', "“": "”", "'": "'", "‘": "’" };
        const word = character => !!character && /[\p{L}\p{N}]/u.test(character);
    
        for (let index = 0; index < input.length;) {
            const open = input[index];
            const close = pairs[open];
            let end = index + 1;
            if (close && !(open === "'" && word(input[index - 1]))) {
                for (; end < input.length; end++) {
                    if (input[end] === "\\") { end++; continue; }
                    if (input[end] !== close) continue;
                    if ((close === "'" || close === "’") && word(input[end - 1]) && word(input[end + 1])) continue;
                    break;
                }
                if (end < input.length) {
                    masked += `${token}${quotes.length}\uE001`;
                    quotes.push(input.slice(index, end + 1));
                    index = end + 1;
                    continue;
                }
            }
            masked += input[index++];
        }

        // Song titles, artists and names keep their wording ("Stand By Me", "Sweet Child O' Mine").
        const phrases = [...new Set(protectedPhrases.map(value => String(value || "").trim()).filter(value => value.length >= 2))]
            .sort((a, b) => b.length - a.length);
        for (const phrase of phrases) {
            const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['’]/g, "['’]").replace(/\s+/g, "\\s+");
            masked = masked.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "giu"), match => {
                quotes.push(match);
                return `${token}${quotes.length - 1}\uE001`;
            });
        }
    
        const casing = (original, replacement) => original.length > 1 && original === original.toUpperCase()
            ? replacement.toUpperCase()
            : original !== "I" && !/^i['’]/i.test(original) && /^[A-Z]/.test(original)
                ? replacement[0].toUpperCase() + replacement.slice(1)
                : replacement;
        const modifiers = "(?:really|still|just|already|also|only|always|never|not|now|usually|often|sometimes|even|probably|certainly|definitely|currently|actually|finally|almost|perhaps|ever|myself|no longer)";
        masked = masked
            .replace(/\bi(['’])m\b/gi, (match, apostrophe) => casing(match, `you${apostrophe}re`))
            .replace(/\bi(['’])(ve|ll|d)\b/gi, (match, apostrophe, ending) => casing(match, `you${apostrophe}${ending.toLowerCase()}`))
            .replace(new RegExp(`\\bI(\\s+(?:${modifiers}\\s+)*)am\\b`, "gi"), "you$1are")
            .replace(new RegExp(`\\bI(\\s+(?:${modifiers}\\s+)*)was(n['’]t)?\\b`, "gi"), (match, spacing, negative) => `you${spacing}were${negative || ""}`)
            .replace(/\b(am)\s+I\b/gi, (match, verb) => `${casing(verb, "are")} you`)
            .replace(/\b(was)(n['’]t)?\s+I\b/gi, (match, verb, negative) => `${casing(verb, "were")}${negative || ""} you`)
            // "the mine" is a place, and "i.e." is an abbreviation; neither is the speaker.
            .replace(/\b(?:the|a|an|this|that|old|abandoned|coal|gold|silver|salt|diamond|copper|iron|land|sea)\s+mine\b/gi,
                match => match.replace(/mine$/i, word => `${token}${quotes.push(word) - 1}\uE001`))
            .replace(/\bi\.e\./gi, match => `${token}${quotes.push(match) - 1}\uE001`)
            .replace(/\b(I|me|my|mine|myself)\b/gi, match => {
                const replacement = { i: "you", me: "you", my: "your", mine: "yours", myself: "yourself" }[match.toLowerCase()];
                return match.toLowerCase() === "i" ? "you" : casing(match, replacement);
            })
            .replace(/(^[ \t]*|[.!?][ \t]+|\n[ \t]*)(you(?:['’](?:re|ve|ll|d))?\b)/g, (match, prefix, subject) => prefix + subject[0].toUpperCase() + subject.slice(1));
    
        return masked.replace(new RegExp(`${token}(\\d+)\uE001`, "g"), (match, index) => quotes[Number(index)] ?? match);
    }

    function setInput(input, value) {

        const setter =
            Object.getOwnPropertyDescriptor(
                input.tagName === "TEXTAREA"
                    ? HTMLTextAreaElement.prototype
                    : HTMLInputElement.prototype,
                "value"
            )?.set;

        if (!setter) {
            throw new Error("Input setter unavailable.");
        }

        input.focus();

        setter.call(input, value);

        input.dispatchEvent(
            new Event("input", { bubbles:true })
        );

        input.dispatchEvent(
            new Event("change", { bubbles:true })
        );
    }

    // ======================================
    // CHARACTER SYNCHRONIZATION
    // ======================================

    function updateFilters() {

        const select = $("filter");
        const value = select.value;

        select.replaceChildren();

        const options = [
            ["characters", "All detected characters"]
        ];

        if (
            characters.some(
                character => !character.categoryId
            )
        ) {

            options.push([
                "uncategorized",
                "Uncategorized characters"
            ]);
        }

        for (const category of categories) {

            if (
                characters.some(
                    character =>
                        character.categoryId === category.id
                )
            ) {

                options.push([
                    `category:${category.id}`,
                    category.name
                ]);
            }
        }

        for (const [id, name] of options) {

            const option = el("option", name);
            option.value = id;

            select.appendChild(option);
        }

        select.value = [...select.options].some(
            option => option.value === value
        ) ? value : "characters";
    }

    function refreshPickers() {

        for (const node of panel.querySelectorAll(
            ".res-person"
        )) {

            node.dispatchEvent(
                new Event("res-refresh-picker")
            );
        }
    }

    function applySyncPayload(payload) {

        checkStory();

        try {

            if (
                !Array.isArray(payload.entries) ||
                !Number.isFinite(payload.timestamp) ||
                payload.timestamp <= syncedAt ||
                payload.timestamp < changedAt
            ) return;

            const seen = new Set();

            characters = payload.entries
                .filter(entry => {

                    if (
                        !entry ||
                        entry.character !== true ||
                        typeof entry.name !== "string" ||
                        !entry.name.trim()
                    ) {
                        return false;
                    }

                    const key = normalize(entry.name);

                    if (seen.has(key)) {
                        return false;
                    }

                    seen.add(key);

                    return true;
                })
                .sort(
                    (a,b) =>
                        a.name.localeCompare(b.name)
                );

            categories = Array.isArray(payload.categories)
                ? payload.categories
                : [];

            syncedAt = payload.timestamp;

            status(
                "sync-status",
                `${characters.length} characters detected`
            );

            $("sync-status").style.color =
                characters.length
                    ? "#8bcfa1"
                    : "#d6b17b";

            if (!characters.length) {

                status(
                    "sync-status",
                    "No characters detected. Manual names are available."
                );
            }

            updateFilters();
            refreshPickers();

            console.info(
                `[RES SYNC] ${characters.length} characters loaded`
            );

        } catch (error) {

            console.error("[RES SYNC]", error);
        }
    }

    function scan(node) {

        if (
            !node ||
            !isStoryOpen()
        ) return;

        if (node.nodeType === Node.TEXT_NODE) {
            node = node.parentElement;
        }

        if (
            !node ||
            node.nodeType !== Node.ELEMENT_NODE &&
            node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE
        ) return;

        const excluded =
            'script,style,textarea,input,[role="textbox"],' +
            '[contenteditable]:not([contenteditable="false"])';

        if (
            panel.contains(node) ||
            root.contains(node) ||
            node.nodeType === Node.ELEMENT_NODE &&
            node.closest(excluded)
        ) return;

        if (!(node.textContent || "").includes(START)) return;

        const walker = document.createTreeWalker(
            node,
            NodeFilter.SHOW_TEXT,
            {
                acceptNode(textNode) {

                    const parent = textNode.parentElement;

                    return !parent ||
                        panel.contains(parent) ||
                        root.contains(parent) ||
                        parent.closest(excluded)
                        ? NodeFilter.FILTER_REJECT
                        : NodeFilter.FILTER_ACCEPT;
                }
            }
        );

        const segments = [];
        let text = "";
        let current;

        while ((current = walker.nextNode())) {

            const value = current.nodeValue || "";

            if (!value) continue;

            segments.push({
                node: current,
                value,
                start: text.length
            });

            text += value;
        }

        const removals = new Map();
        let cursor = 0;

        while (cursor < text.length) {

            const start = text.indexOf(START, cursor);

            if (start < 0) break;

            const end = text.indexOf(END, start + START.length);

            if (end < 0) break;

            const finish = end + END.length;
            cursor = start + START.length;

            let payload;

            try {

                payload = JSON.parse(
                    text.slice(start + START.length, end)
                );

            } catch {

                continue;
            }

            if (
                !payload ||
                !Array.isArray(payload.entries) ||
                !Number.isFinite(payload.timestamp)
            ) continue;

            applySyncPayload(payload);

            for (const segment of segments) {

                const localStart = Math.max(0, start - segment.start);
                const localEnd = Math.min(
                    segment.value.length,
                    finish - segment.start
                );

                if (localStart >= localEnd) continue;

                if (!removals.has(segment)) {
                    removals.set(segment, []);
                }

                removals.get(segment).push([localStart, localEnd]);
            }

            cursor = finish;
        }

        for (const [segment, ranges] of removals) {

            let value = segment.value;

            for (const [start, end] of ranges.reverse()) {
                value = value.slice(0, start) + value.slice(end);
            }

            segment.node.nodeValue = value;
        }
    }

    new MutationObserver(mutations => {

        for (const mutation of mutations) {

            if (mutation.type === "characterData") {
                scan(mutation.target);
            }

            if (mutation.type === "childList") {
                scan(mutation.target);
            }
        }

    }).observe(document.body, {
        childList:true,
        subtree:true,
        characterData:true
    });

    function filteredCharacters() {

        const filter = $("filter").value;

        if (filter === "uncategorized") {

            return characters.filter(
                character => !character.categoryId
            );
        }

        if (filter.startsWith("category:")) {

            const id = filter.slice(9);

            return characters.filter(
                character => character.categoryId === id
            );
        }

        return characters;
    }

    $("filter").onchange = refreshPickers;

    $("refresh").onclick = async () => {

        const input = findInput();
        const send = findSend();

        if (!input || !send || send.disabled) {

            status(
                "sync-status",
                "Open an idle Text Adventure in DO mode."
            );

            return;
        }

        if (input.value.trim()) {

            status(
                "sync-status",
                "Clear or send the current DO input first."
            );

            return;
        }

        status("sync-status", "Refreshing characters...");

        try {

            setInput(input, "/res-sync");

            await new Promise(
                resolve => setTimeout(resolve, 100)
            );

            if (findInput()?.value !== "/res-sync") {

                throw new Error(
                    "Refresh command not retained."
                );
            }

            send.click();

        } catch (error) {

            status("sync-status", error.message);
        }
    };

    // ======================================
    // PERFORMERS AND AUDIENCE
    // ======================================

    function performanceRoles(role) {
        const seen = new Set();
        return role.split(/\s+&\s+/).map(label => label.trim()).filter(label => {
            const key = normalize(label);
            if (!key || seen.has(key)) return false;
            seen.add(key);
            return true;
        }).slice(0, 3);
    }

    function performerProfileKey(storyKey, name, role) {
        const roleKey = normalize(role).replace(/^(?:lead|backing) vocals$/, "vocals");
        return "resonance.performer.v1:" + JSON.stringify([storyKey, normalize(name), roleKey]);
    }

    function loadPerformerProfile(key) {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            if (saved && typeof saved === "object") return {
                skill: Object.hasOwn(skillLevels, saved.skill) ? saved.skill : "",
                fame: Object.hasOwn(fameLevels, saved.fame) ? saved.fame : "",
                style: typeof saved.style === "string" ? saved.style.slice(0, 140) : ""
            };
        } catch {}
        return { skill: "", fame: "", style: "" };
    }

    function readProfileFields(group) {
        return {
            instrument: group.dataset.instrument.slice(0, 80),
            skill: group.querySelector(".res-skill").value,
            fame: group.querySelector(".res-fame").value,
            style: group.querySelector(".res-playing-style").value.trim().slice(0, 140)
        };
    }

    function profileControl(choices, className, label, value) {
        const select = el("select", undefined, className);
        select.setAttribute("aria-label", label);
        for (const [key, text] of Object.entries(choices)) {
            const option = el("option", text);
            option.value = key;
            select.append(option);
        }
        select.value = value;
        return select;
    }

    function renderPerformerProfiles(container, name, role, remember = true) {
        const instruments = name.trim() ? performanceRoles(role) : [];
        const existing = [...container.querySelectorAll(".res-performance-profile")].map(readProfileFields);
        container.hidden = !instruments.length;
        container.querySelector(".res-performance-fields").replaceChildren(...instruments.map(instrument => {
            const key = performerProfileKey(storyId(), name, instrument);
            const saved = remember ? loadPerformerProfile(key)
                : existing.find(profile => profile.instrument === instrument) || { skill: "", fame: "", style: "" };
            const fields = el("div", undefined, "res-performance-profile");
            fields.dataset.instrument = instrument;
            const skill = profileControl(skillLevels, "res-skill", instrument + " skill", saved.skill);
            const fame = profileControl(fameLevels, "res-fame", instrument + " reputation", saved.fame);
            const style = el("input", undefined, "res-playing-style");
            style.setAttribute("aria-label", instrument + " playing style");
            style.placeholder = "e.g. precise phrasing or quick, clean transitions";
            style.maxLength = 140;
            style.value = saved.style;
            fields.append(el("strong", instrument), el("label", "Skill"), skill,
                el("label", "Reputation"), fame, el("label", "Playing style (optional)"), style);
            fields.onchange = () => {
                if (!remember) return;
                const { skill, fame, style } = readProfileFields(fields);
                try {
                    if (skill || fame || style) localStorage.setItem(key, JSON.stringify({ skill, fame, style }));
                    else localStorage.removeItem(key);
                } catch {
                    status("action-status", "Performer settings could not be saved. They still apply to this scene.");
                }
            };
            return fields;
        }));
    }

    function readPeople() {

        return [
            ...panel.querySelectorAll(".res-person")
        ].map(row => {

            const role = row.querySelector(
                ".res-role"
            )?.value;

            const profiles = [...row.querySelectorAll(".res-performance-profile")]
                .map(readProfileFields).filter(profile => profile.skill || profile.fame || profile.style);
            return {
                name: row.querySelector(
                    ".res-name"
                ).value.trim(),

                role: row.dataset.group === "listener"
                    ? "Listener"
                    : role === "Other"
                        ? row.querySelector(
                            ".res-custom"
                        ).value.trim()
                        : role || "",
                ...(profiles.length ? { profiles } : {}),
                ...(row.dataset.guest === "true" ? { guest: true } : {}),
                ...(row.dataset.artistId ? { artistId: row.dataset.artistId } : {})
            };
        });
    }

    function updateAddButtons() {

        const count = panel.querySelectorAll(
            ".res-person"
        ).length;

        $("add-performer").disabled =
            count >= MAX_PARTICIPANTS;

        $("add-listener").disabled =
            count >= MAX_PARTICIPANTS;
        $("add-guest").disabled = count >= MAX_PARTICIPANTS;
    }

    function addPerson(
        group = "performer",
        initialName = "",
        initialRole = "",
        artistId = "",
        guest = false
    ) {

        if (
            panel.querySelectorAll(".res-person")
                .length >= MAX_PARTICIPANTS
        ) return;

        const row = el(
            "div",
            undefined,
            "res-person"
        );

        row.dataset.group = group;
        if (guest) row.dataset.guest = "true";
        if (artistId) row.dataset.artistId = artistId;
        let refreshProfile = () => {};

        const header = el(
            "div",
            undefined,
            "res-row"
        );

        const title = el(
            "strong",
            group === "listener"
                ? "Listener"
                : guest ? "Guest performer" : "Participant"
        );

        title.style.flex = "1";

        const remove = el(
            "button",
            "×",
            "res-remove"
        );

        remove.onclick = () => {

            row.remove();
            updateAddButtons();
            refreshPickers();
        };

        header.append(title, remove);

        const name = el("input");

        name.className = "res-name";
        name.placeholder = "Search or enter character...";
        if (guest) name.placeholder = "e.g. a street violinist, an unknown DJ, a local band";
        name.autocomplete = "off";
        name.value = initialName;

        const browse = el(
            "button",
            "Browse characters",
            "res-secondary"
        );

        browse.style.width = "100%";
        browse.style.marginTop = "6px";

        const picker = el(
            "div",
            undefined,
            "res-picker"
        );

        picker.hidden = true;

        function renderPicker(all = false) {

            if (guest) return;
            picker.replaceChildren();

            const query = all
                ? ""
                : normalize(name.value);

            const used = new Set(
                [...panel.querySelectorAll(".res-name")]
                    .filter(input => input !== name)
                    .map(input => normalize(input.value))
            );

            const seen = new Set();

            const candidates = filteredCharacters().filter(entry => {

                const key = normalize(entry.name);

                if (
                    used.has(key) ||
                    seen.has(key)
                ) return false;

                if (
                    query &&
                    !key.includes(query) &&
                    !normalize(entry.originalName)
                        .includes(query)
                ) return false;

                seen.add(key);

                return true;
            });

            for (const entry of candidates) {

                const button = el(
                    "button",
                    undefined,
                    "res-option"
                );

                button.append(
                    el("strong", entry.name),
                    el(
                        "div",
                        entry.category || "Character",
                        "res-caption"
                    )
                );

                button.onpointerdown = event =>
                    event.preventDefault();

                button.onclick = () => {

                    name.value = entry.name;
                    delete row.dataset.artistId;
                    refreshProfile();
                    picker.hidden = true;
                    refreshPickers();
                };

                picker.appendChild(button);
            }

            if (!candidates.length) {

                picker.appendChild(
                    el(
                        "div",
                        "No matching characters. Enter a name manually.",
                        "res-caption"
                    )
                );
            }

            picker.hidden = false;
        }

        name.oninput = () => {
            delete row.dataset.artistId;
            refreshProfile();
            renderPicker();
        };
        name.onfocus = () => renderPicker();

        name.onblur = () => {

            setTimeout(() => {

                if (
                    !row.contains(document.activeElement)
                ) {

                    picker.hidden = true;
                }

            }, 150);
        };

        browse.onclick = () => {

            if (picker.hidden) {

                scan(document.body);
                renderPicker(true);

            } else {

                picker.hidden = true;
            }
        };

        row.addEventListener(
            "res-refresh-picker",
            () => {

                if (!picker.hidden) {
                    renderPicker(true);
                }
            }
        );

        row.append(
            header,
            el("label", guest ? "Description or stage name" : "Character"),
            name,
            ...(guest ? [el("div", "An incidental performer for this scene. Choose an instrument or role below.", "res-caption")] : [browse]),
            picker
        );

        if (group === "performer") {

            const role = el("select");
            role.className = "res-role";

            const unassigned = el(
                "option",
                "No assigned role — follow the action"
            );
            unassigned.value = "";
            role.appendChild(unassigned);

            for (const value of roles) {

                const option = el("option", value);
                option.value = value;

                role.appendChild(option);
            }

            role.value = initialRole;

            const custom = el("input");

            custom.className = "res-custom";
            custom.placeholder =
                "Custom role or instrument";

            custom.hidden = role.value !== "Other";

            const performanceDetails = el("details");
            performanceDetails.append(el("summary", "Performance profile"), el("div", undefined, "res-performance-fields"));
            refreshProfile = () => renderPerformerProfiles(
                performanceDetails, name.value, role.value === "Other" ? custom.value : role.value, !guest
            );
            role.onchange = () => {

                custom.hidden =
                    role.value !== "Other";
                refreshProfile();
            };
            custom.oninput = refreshProfile;
            refreshProfile();

            row.append(
                el("label", "Musical role (optional)"),
                role,
                custom,
                performanceDetails
            );
        }

        $(group === "listener"
            ? "listeners"
            : "performers"
        ).appendChild(row);

        updateAddButtons();
    }

    $("add-performer").onclick = () =>
        addPerson("performer");

    $("add-guest").onclick = () =>
        addPerson("performer", "An unknown performer", "", "", true);

    $("add-listener").onclick = () =>
        addPerson("listener");

    function updateModeHint() {

        const mode = $("mode").value;
        $("dj-details").hidden = mode !== "dj";
        const festivalDetails = $("festival-details");
        festivalDetails.hidden = ["internal", "soundtrack"].includes(mode);
        if (mode === "festival" && !festivalDetails.hidden) {
            festivalDetails.open = true;
            $("festival-enabled").checked = true;
        }

        $("mode-hint").textContent = mode === "internal"
            ? "Only the character named in your action experiences the music internally. Others cannot hear it."
            : mode === "soundtrack"
                ? "Background score for the narration. Characters cannot hear or react to it."
                : sceneHints[mode] || "Participants and roles are optional. Your action describes who plays or listens.";
    }

    $("mode").onchange = updateModeHint;
    updateModeHint();

    updateAddButtons();

    // ======================================
    // MUSICBRAINZ SEARCH
    // ======================================

    function musicBrainzQuote(value) {
        return '"' + value.replace(/["\\]/g, character => "\\" + character) + '"';
    }

    function musicBrainzId(value) {
        return typeof value === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value) ? value : "";
    }

    function eventDates(event) {
        const begin = event["life-span"]?.begin;
        const end = event["life-span"]?.end;
        return [begin, end !== begin ? end : ""].filter(value => typeof value === "string" && value).join(" – ");
    }

    function readFestival(mode) {
        if (["internal", "soundtrack"].includes(mode) || (!$("festival-enabled").checked && mode !== "festival")) return null;
        return {
            ...Object.fromEntries(festivalFields.map(key => [key, $("festival-" + key).value.trim()])),
            sourceId: festivalRecord?.id || "",
            sourceArtists: festivalRecord?.artists || []
        };
    }

    for (const field of ["name", "date", "venue"]) {
        $("festival-" + field).oninput = () => {
            festivalRevision++;
            festivalRecord = null;
            status("festival-status", "Custom setting. Search again to restore the MusicBrainz reference.");
        };
    }

    async function useFestival(result, revision) {
        const activeStory = storyId();
        $("festival-enabled").checked = true;
        $("festival-name").value = result.name.slice(0, 160);
        $("festival-date").value = eventDates(result).slice(0, 80);
        $("festival-venue").value = "";
        $("festival-results").replaceChildren();
        festivalRecord = { id: result.id, artists: [] };
        status("festival-status", "Loading documented venue and performers…");
        try {
            const event = await mbRequest("https://musicbrainz.org/ws/2/event/" + result.id + "?inc=artist-rels+place-rels&fmt=json");
            if (revision !== festivalRevision || activeStory !== storyId()) return;
            const relations = Array.isArray(event.relations) ? event.relations : [];
            const places = [...new Set(relations.filter(relation => relation?.place && /held at|venue/i.test(relation.type))
                .map(relation => relation.place.name).filter(name => typeof name === "string" && name))];
            const artists = [...new Set(relations.filter(relation => relation?.artist && /performer|support act/i.test(relation.type))
                .map(relation => relation.artist.name).filter(name => typeof name === "string" && name))]
                .slice(0, 12).map(name => name.slice(0, 100));
            festivalRecord = { id: result.id, artists };
            $("festival-venue").value = places.join(", ").slice(0, 160);
            status("festival-status", artists.length
                ? "Documented performers (may be incomplete): " + artists.join(", ")
                : "No direct performers were returned for this edition. You can enter names for your story.");
        } catch (error) {
            if (revision === festivalRevision && activeStory === storyId()) {
                status("festival-status", "Edition selected. Details could not be loaded. Enter the venue or lineup manually.");
            }
        }
    }

    $("festival-search").onclick = async () => {
        const query = $("festival-query").value.trim();
        if (!query) return status("festival-status", "Enter a festival name.");
        const revision = ++festivalRevision;
        const activeStory = storyId();
        $("festival-results").replaceChildren();
        status("festival-status", "Searching MusicBrainz…");
        try {
            const expression = "event:" + musicBrainzQuote(query) + ' AND type:"Festival"';
            const data = await mbRequest("https://musicbrainz.org/ws/2/event/?query=" + encodeURIComponent(expression) + "&fmt=json&limit=15");
            if (revision !== festivalRevision || activeStory !== storyId()) return;
            const results = (Array.isArray(data.events) ? data.events : []).filter(result =>
                musicBrainzId(result?.id) && typeof result.name === "string" && !result.cancelled &&
                (result.type || "").toLowerCase() === "festival");
            for (const result of results.slice(0, 8)) {
                const button = el("button", undefined, "res-option");
                button.append(el("strong", result.name), el("div", eventDates(result) || "Festival date not listed", "res-caption"));
                button.onclick = () => useFestival(result, ++festivalRevision);
                $("festival-results").append(button);
            }
            status("festival-status", results.length ? "Choose an edition." : "No festival editions found. Enter a setting manually.");
        } catch (error) {
            if (revision === festivalRevision && activeStory === storyId()) status("festival-status", "Festival search failed. You can enter a setting manually.");
        }
    };

    $("artist-search").onclick = async () => {
        const query = $("artist-query").value.trim();
        if (!query) return status("artist-status", "Enter an artist or stage name.");
        const revision = ++artistRevision;
        const activeStory = storyId();
        $("artist-results").replaceChildren();
        status("artist-status", "Searching MusicBrainz…");
        try {
            const data = await mbRequest("https://musicbrainz.org/ws/2/artist/?query=" + encodeURIComponent(musicBrainzQuote(query)) + "&fmt=json&limit=8");
            if (revision !== artistRevision || activeStory !== storyId()) return;
            const artists = (Array.isArray(data.artists) ? data.artists : []).filter(artist =>
                musicBrainzId(artist?.id) && typeof artist.name === "string");
            for (const artist of artists) {
                const button = el("button", undefined, "res-option");
                button.append(el("strong", artist.name), el("div",
                    [artist.disambiguation, artist.type, artist.country].filter(Boolean).join(" · "), "res-caption"));
                button.onclick = () => {
                    if (readPeople().some(person => normalize(person.name) === normalize(artist.name))) {
                        return status("artist-status", "That name is already in this scene.");
                    }
                    if ($("add-performer").disabled) return status("artist-status", "The participant list is full.");
                    addPerson("performer", artist.name, "", artist.id);
                    $("artist-results").replaceChildren();
                    status("artist-status", artist.name + " added. Choose a musical role to set their profile.");
                };
                $("artist-results").append(button);
            }
            status("artist-status", artists.length ? "Choose an artist." : "No artists found.");
        } catch (error) {
            if (revision === artistRevision && activeStory === storyId()) status("artist-status", "Artist search failed. Enter a name manually instead.");
        }
    };

    for (const kind of ["festival", "artist"]) {
        $(kind + "-query").onkeydown = event => {
            if (event.key === "Enter") {
                event.preventDefault();
                $(kind + "-search").click();
            }
        };
        $(kind + "-query").oninput = () => {
            if (kind === "festival") festivalRevision++;
            else artistRevision++;
            $(kind + "-results").replaceChildren();
            status(kind + "-status", "");
        };
    }

    function setlistLink(value) {
        try {
            const url = new URL(value);
            if (url.origin === "https://www.setlist.fm" && url.pathname.startsWith("/setlist/")) return url.href;
        } catch {}
        return "https://www.setlist.fm/";
    }

    function renderSetlists(setlists) {
        for (const setlist of setlists) {
            const card = el("details");
            const artist = setlist.artist?.name || "Unknown artist";
            const heading = [artist, setlist.eventDate, setlist.venue?.name, setlist.venue?.city?.name].filter(Boolean).join(" · ");
            const source = el("a", "Source: concert setlist on setlist.fm");
            source.href = setlistLink(setlist.url);
            source.target = "_blank";
            source.rel = "noopener noreferrer";
            card.append(el("summary", heading), source);
            const sets = setlist.sets?.set ?? setlist.set;
            for (const set of Array.isArray(sets) ? sets : []) {
                if (set.name) card.append(el("strong", set.name));
                else if (set.encore) card.append(el("strong", "Encore " + set.encore));
                const songs = (Array.isArray(set.song) ? set.song : []).filter(song => song?.name);
                const list = el("ol");
                for (const song of songs) list.append(el("li", song.name));
                if (songs.length) card.append(list);
            }
            $("setlist-results").append(card);
        }
    }

    const setlistStorageAvailable = typeof GM_getValue === "function" &&
        typeof GM_setValue === "function" && typeof GM_deleteValue === "function";

    function configureSetlistKey() {
        if (!setlistStorageAvailable) return;
        const action = GM_getValue(SETLIST_KEY, "") ? "change or remove" : "save";
        const answer = prompt("Enter your setlist.fm API key to " + action + " it. An empty value removes the saved key.", "");
        if (answer === null) return;
        const key = answer.trim();
        if (key && (/\s/.test(key) || key.length > 200)) {
            status("setlist-key-status", "Enter a valid API key without spaces.");
            return;
        }
        try {
            if (key) GM_setValue(SETLIST_KEY, key);
            else GM_deleteValue(SETLIST_KEY);
        } catch {
            status("setlist-key-status", "The userscript manager could not update the API key.");
            return;
        }
        setlistRevision++;
        $("setlist-results").replaceChildren();
        status("setlist-status", "");
        status("setlist-key-status", key ? "API key saved in Tampermonkey." : "API key removed.");
    }

    $("setlist-key").onclick = configureSetlistKey;
    $("setlist-key").disabled = !setlistStorageAvailable;
    status("setlist-key-status", setlistStorageAvailable
        ? (GM_getValue(SETLIST_KEY, "") ? "API key already saved." : "No API key saved.")
        : "API key storage is unavailable. Install the current userscript in Tampermonkey and reload NovelAI.");
    if (setlistStorageAvailable && typeof GM_registerMenuCommand === "function") {
        GM_registerMenuCommand("Set setlist.fm API key", configureSetlistKey);
    }

    $("setlist-search").onclick = async () => {
        const artistName = $("setlist-artist").value.trim();
        const year = $("setlist-year").value.trim();
        if (!artistName) return status("setlist-status", "Enter an artist name.");
        if (year && !/^\d{4}$/.test(year)) return status("setlist-status", "Enter a four-digit year.");
        const key = setlistStorageAvailable ? GM_getValue(SETLIST_KEY, "") : "";
        if (!key) return status("setlist-status", "Use the Set setlist.fm API key button above first.");
        const revision = ++setlistRevision;
        const activeStory = storyId();
        const query = new URLSearchParams({ artistName });
        if (year) query.set("year", year);
        $("setlist-results").replaceChildren();
        status("setlist-status", "Searching setlist.fm…");
        try {
            const result = await request("https://api.setlist.fm/rest/1.0/search/setlists?" + query, { "x-api-key": key });
            if (revision !== setlistRevision || activeStory !== storyId()) return;
            const matches = Array.isArray(result.setlist) ? result.setlist.filter(Boolean).slice(0, 8) : [];
            renderSetlists(matches);
            status("setlist-status", matches.length ? "Open a concert to see its songs." : "No matching concerts found.");
        } catch (error) {
            if (revision !== setlistRevision || activeStory !== storyId()) return;
            const message = error.message === "HTTP 404" ? "No matching concerts found."
                : /HTTP (401|403)/.test(error.message) ? "setlist.fm did not accept the key. Check your Tampermonkey setting."
                    : "setlist.fm search failed. Try again later.";
            status("setlist-status", message);
        }
    };
    for (const field of ["setlist-artist", "setlist-year"]) {
        $(field).oninput = () => {
            setlistRevision++;
            $("setlist-results").replaceChildren();
            status("setlist-status", "");
        };
    }

    function renderResults(tracks) {

        $("results").replaceChildren();

        for (const track of tracks) {

            const button = el(
                "button",
                undefined,
                "res-option"
            );

            button.append(
                el("strong", track.title),
                el("div", artist(track)),
                el(
                    "div",
                    [
                        track.releases?.[0]?.title,
                        track["first-release-date"],
                        track.disambiguation,
                        duration(track.length / 1000)
                    ].filter(Boolean).join(" · "),
                    "res-caption"
                )
            );

            button.onclick = () =>
                selectTrack(track);

            $("results").appendChild(button);
        }

        status(
            "status",
            `${tracks.length} recordings found`
        );
    }

    async function search() {

        const query = $("query").value.trim();
        const revision = ++searchRevision;

        if (query.length < 3) {

            $("results").replaceChildren();

            status(
                "status",
                "Enter at least 3 characters."
            );

            return;
        }

        const key = normalize(query);

        if (searchCache.has(key)) {

            renderResults(searchCache.get(key));
            return;
        }

        status("status", "Searching MusicBrainz...");

        try {

            const url = new URL(
                "https://musicbrainz.org/ws/2/recording"
            );

            url.searchParams.set(
                "query",
                fuzzyQuery(query)
            );

            url.searchParams.set("fmt", "json");
            url.searchParams.set("limit", "50");

            let result = await mbRequest(url.href);

            if (revision !== searchRevision) return;

            let tracks = result.recordings || [];

            if (!tracks.length) {

                url.searchParams.set("query", key);

                result = await mbRequest(url.href);

                if (revision !== searchRevision) return;

                tracks = result.recordings || [];
            }

            const seen = new Set();

            tracks = tracks.filter(track => {

                if (seen.has(track.id)) return false;

                seen.add(track.id);

                return true;

            }).sort(
                (a,b) =>
                    rankTrack(b, query) -
                    rankTrack(a, query)
            ).slice(0,40);

            cacheSet(searchCache, key, tracks);

            renderResults(tracks);

        } catch (error) {

            if (revision === searchRevision) {

                status("status", error.message);
            }
        }
    }

    $("query").oninput = () => {

        clearTimeout(searchTimer);

        searchRevision++;

        searchTimer = setTimeout(search, 350);
    };

    $("query").onkeydown = event => {

        if (event.key === "Enter") {

            event.preventDefault();

            clearTimeout(searchTimer);
            search();
        }
    };

    function selectTrack(track) {

        selected = track;

        $("title").value = track.title || "";
        $("artist").value = artist(track);

        $("album").value = [
            track.releases?.[0]?.title,
            track.disambiguation
        ].filter(Boolean).join(" · ");

        $("profile").value = [
            track.length
                ? `Duration: ${duration(track.length / 1000)}`
                : "",

            track["first-release-date"]
                ? `Release: ${track["first-release-date"]}`
                : "",

            track.disambiguation
                ? `Version: ${track.disambiguation}`
                : "",

            track.tags?.length
                ? `Tags: ${track.tags.map(t => t.name).join(", ")}`
                : "",

            "Tempo, key and instrumentation are not independently verified."

        ].filter(Boolean).join("\n");

        $("selected").replaceChildren(
            el("strong", track.title),
            el("div", artist(track), "res-caption"),
            el(
                "div",
                $("album").value,
                "res-caption"
            )
        );

        $("selected").hidden = false;

        $("results").replaceChildren();

        status("status", "Recording selected");

        clearLyrics();

        if ($("auto-lyrics").checked) {
            startLyrics();
        }
    }

    // ======================================
    // LRCLIB LYRICS
    // ======================================

    function lyricsText(entry) {

        if (entry.instrumental) return "";

        return String(
            entry.plainLyrics || ""
        ).trim() ||

            String(entry.syncedLyrics || "")
                .replace(
                    /\[\d+:\d+(?:[.:]\d+)?\]/g,
                    ""
                )
                .replace(
                    /<\d+:\d+(?:[.:]\d+)?>/g,
                    ""
                )
                .trim();
    }

    function clearLyrics() {

        lyricsRevision++;
        lyricsTask = null;
        variants = [];

        $("lyrics").value = "";

        $("variants").replaceChildren();
        $("variants").hidden = true;
    }

    function applyVariant(index) {

        const entry = variants[index];

        if (!entry) return;

        $("lyrics").value = lyricsText(entry);

        status(
            "lyrics-status",
            entry.instrumental
                ? "Instrumental recording"
                : `Lyrics loaded · ${$("lyrics").value.length} characters`
        );
    }

    function showVariants(entries) {

        variants = entries;

        $("variants").replaceChildren();

        entries.forEach((entry,index) => {

            const option = el(
                "option",
                [
                    entry.albumName || "Unknown album",
                    duration(Number(entry.duration)),
                    entry.instrumental
                        ? "Instrumental"
                        : "Lyrics"
                ].filter(Boolean).join(" · ")
            );

            option.value = String(index);

            $("variants").appendChild(option);
        });

        $("variants").hidden = entries.length <= 1;

        if (entries.length) {
            applyVariant(0);
        }
    }

    async function loadLyrics(force = false) {

        const title = $("title").value.trim();
        const artistName = $("artist").value.trim();
        const album = $("album").value.trim();

        const length = selected?.length / 1000 || 0;

        if (!title || !artistName) return;

        const revision = ++lyricsRevision;

        variants = [];

        $("lyrics").value = "";
        $("variants").hidden = true;

        status("lyrics-status", "Searching LRCLIB...");

        const key = JSON.stringify([
            title,
            artistName,
            album,
            length
        ]);

        function rank(items) {

            return (Array.isArray(items) ? items : [])
                .map(entry => {

                    const t = similarity(
                        entry.trackName || entry.name,
                        title
                    );

                    const a = similarity(
                        words(entry.artistName)
                            .sort().join(" "),

                        words(artistName)
                            .sort().join(" ")
                    );

                    if (t < .65 || a < .60) {
                        return null;
                    }

                    if (
                        !lyricsText(entry) &&
                        !entry.instrumental
                    ) return null;

                    let score = t * 100 + a * 100;

                    if (album && entry.albumName) {

                        score += similarity(
                            album,
                            entry.albumName
                        ) * 35;
                    }

                    if (length && entry.duration) {

                        score += Math.max(
                            -25,
                            35 - Math.abs(
                                length -
                                Number(entry.duration)
                            ) * 2
                        );
                    }

                    if (entry.plainLyrics) score += 20;
                    if (entry.syncedLyrics) score += 5;
                    if (entry.instrumental) score -= 15;

                    return {entry, score};

                })
                .filter(Boolean)
                .sort((a,b) => b.score - a.score);
        }

        try {

            if (!force && lyricsCache.has(key)) {

                showVariants(lyricsCache.get(key));
                return;
            }

            const query = new URLSearchParams({
                track_name:title,
                artist_name:artistName
            });

            let result = await request(
                `https://lrclib.net/api/search?${query}`
            );

            if (revision !== lyricsRevision) return;

            let matches = rank(result);

            if (!matches.length) {

                const fallback = new URLSearchParams({
                    q:`${artistName} ${title}`
                });

                result = await request(
                    `https://lrclib.net/api/search?${fallback}`
                );

                if (revision !== lyricsRevision) return;

                matches = rank(result);
            }

            if (!matches.length) {

                status(
                    "lyrics-status",
                    "No reliable lyrics match found."
                );

                return;
            }

            const seen = new Set();

            const entries = matches
                .map(match => match.entry)
                .filter(entry => {

                    if (seen.has(entry.id)) return false;

                    seen.add(entry.id);

                    return true;
                })
                .slice(0,30);

            cacheSet(lyricsCache, key, entries);

            showVariants(entries);

        } catch (error) {

            if (revision === lyricsRevision) {

                status(
                    "lyrics-status",
                    error.message
                );
            }
        }
    }

    function startLyrics(force = false) {

        const task = loadLyrics(force);

        lyricsTask = task;

        task.finally(() => {

            if (lyricsTask === task) {
                lyricsTask = null;
            }
        });

        return task;
    }

    $("reload").onclick = () =>
        startLyrics(true);

    $("variants").onchange = () =>
        applyVariant(
            Number($("variants").value)
        );

    $("auto-lyrics").onchange = () => {

        if ($("auto-lyrics").checked) {

            startLyrics();

        } else {

            lyricsRevision++;
            lyricsTask = null;

            status(
                "lyrics-status",
                "Lyrics inclusion disabled"
            );
        }
    };

    for (const id of ["title","artist"]) {

        $(id).oninput = () => {

            selected = null;

            $("selected").hidden = true;
            $("album").value = "";
            $("profile").value = "";

            clearLyrics();

            status(
                "lyrics-status",
                "Track changed. Reload lyrics."
            );
        };
    }

    // ======================================
    // MUSIC EVENT INSERTION
    // ======================================

    for (const command of ["on", "off"]) {
        $(`radio-${command}`).onclick = async () => {
            if (busy) return;
            busy = true;
            layout();
            try {
                const currentStory = storyId();
                const input = await ensureDoInput(currentStory);
                if (!input) return;
                setInput(input, `/res-radio ${command}`);
                await new Promise(resolve => setTimeout(resolve, 100));
                if (storyId() !== currentStory || findInput()?.value !== `/res-radio ${command}`) {
                    throw new Error("NovelAI did not retain the radio command.");
                }
                panel.style.display = "none";
                status("action-status", "Radio command inserted. Press Send to apply it.");
            } catch (error) {
                status("action-status", error.message);
            } finally {
                busy = false;
                layout();
            }
        };
    }

    $("insert").onclick = async () => {

        if (busy) return;

        busy = true;

        $("insert").disabled = true;
        $("insert").textContent = "Please wait...";

        const currentStory = storyId();

        try {

            const title = $("title").value.trim();
            const artistName = $("artist").value.trim();
            const originalAction = $("action").value.trim();
            const action = toSecondPerson(originalAction, [
                $("title").value, $("artist").value,
                ...($("mode").value === "dj" ? [$("outgoing-title").value, $("outgoing-artist").value] : []),
                ...readPeople().map(person => person.name)
            ]);
            const mode = $("mode").value;
            const outgoingTitle = mode === "dj" ? $("outgoing-title").value.trim() : "";
            const outgoingArtist = mode === "dj" ? $("outgoing-artist").value.trim() : "";
            const festival = readFestival(mode);

            const participants = readPeople().filter(
                person => person.name
            );

            if (!title || !artistName) {

                throw new Error(
                    "Select a song first."
                );
            }

            if (!action) {

                throw new Error(
                    "Write your DO action."
                );
            }

            if (outgoingArtist && !outgoingTitle) {
                throw new Error("Enter the outgoing track title or clear its artist.");
            }
            if (festival && !festival.name) {
                throw new Error("Choose a festival edition or enter a festival name.");
            }

            const sceneChanged = () =>
                currentStory !== storyId() ||
                title !== $("title").value.trim() ||
                artistName !== $("artist").value.trim() ||
                originalAction !== $("action").value.trim() ||
                mode !== $("mode").value ||
                JSON.stringify(festival) !== JSON.stringify(readFestival(mode)) ||
                (mode === "dj" && (
                    outgoingTitle !== $("outgoing-title").value.trim() ||
                    outgoingArtist !== $("outgoing-artist").value.trim()
                )) ||
                JSON.stringify(participants) !== JSON.stringify(
                    readPeople().filter(person => person.name)
                );

            const names = participants.map(
                person => normalize(person.name)
            );

            if (
                new Set(names).size !== names.length
            ) {

                throw new Error(
                    "Duplicate characters."
                );
            }

            const includeLyrics =
                $("auto-lyrics").checked &&
                !["instrumental", "hum", "dj"].includes(mode);

            if (includeLyrics) {

                status(
                    "action-status",
                    "Waiting for lyrics..."
                );

                if (lyricsTask) {
                    await lyricsTask;
                }

                if (
                    !$("lyrics").value.trim() &&
                    !variants.length
                ) {

                    await startLyrics();
                }
            }

            if (sceneChanged()) {

                throw new Error(
                    "Event changed. Try again."
                );
            }

            if (
                includeLyrics &&
                $("auto-lyrics").checked &&
                !$("lyrics").value.trim() &&
                !variants.some(entry => entry.instrumental)
            ) {

                if (!confirm(
                    "Lyrics unavailable. Continue without lyrics?"
                )) return;
            }

            const payload = {

                schemaVersion:9,

                id:crypto.randomUUID(),

                title:title.slice(0,500),

                artist:artistName.slice(0,500),

                mode,

                performance:modes[mode],
                ...(outgoingTitle ? { outgoingTitle, outgoingArtist } : {}),
                ...(festival ? { festival } : {}),

                participants:participants.map(
                    person => ({
                        name:person.name.slice(0,500),
                        role:person.role.slice(0,500),
                        ...(person.profiles ? { profiles: person.profiles } : {}),
                        ...(person.guest ? { guest: true } : {}),
                        ...(person.artistId ? { artistId: person.artistId } : {})
                    })
                ),

                version:$("album").value.slice(0,1000),

                profile:$("profile").value.slice(0,4000),

                lyrics:
                    includeLyrics &&
                    $("auto-lyrics").checked
                        ? $("lyrics").value.slice(0,12000)
                        : "",

                action:action.slice(0,4000),

                saveMemory:$("memory").checked,

                duration:"narrative"
            };

            const command =
                "/res " + JSON.stringify(payload);

            if (command.length > 40005) {

                throw new Error(
                    "Music event is too large."
                );
            }

            const input = await ensureDoInput(currentStory);

            if (!input) return;

            if (sceneChanged()) {
                throw new Error("Event changed. Try again.");
            }

            setInput(input, command);

            await new Promise(
                resolve => setTimeout(resolve,100)
            );

            if (
                findInput()?.value !== command ||
                currentStory !== storyId()
            ) {

                throw new Error(
                    "NovelAI did not retain the command."
                );
            }

            $("action").value = action;
            panel.style.display = "none";

            status(
                "action-status",
                "Inserted. Press Send."
            );

        } catch (error) {

            status(
                "action-status",
                error.message
            );

            console.error("[RES INSERT]",error);

        } finally {

            busy = false;

            $("insert").disabled = false;
            $("insert").textContent = "Insert";
            layout();
        }
    };

    // ======================================
    // STORY LIFECYCLE
    // ======================================

    function checkStory() {

        const current = isStoryOpen() ? storyId() : "";

        if (current === story) return;

        story = current;
        changedAt = Date.now();
        syncedAt = 0;

        characters = [];
        categories = [];
        selected = null;

        clearLyrics();
        clearTimeout(searchTimer);

        searchRevision++;
        festivalRevision++;
        artistRevision++;
        setlistRevision++;
        festivalRecord = null;

        for (const id of [
            "query",
            "title",
            "artist",
            "album",
            "profile",
            "outgoing-title",
            "outgoing-artist",
            "artist-query",
            "festival-query",
            "setlist-artist",
            "setlist-year",
            ...festivalFields.map(key => "festival-" + key),
            "action"
        ]) {

            $(id).value = "";
        }

        $("results").replaceChildren();

        $("selected").hidden = true;

        $("performers").replaceChildren();
        $("listeners").replaceChildren();
        $("festival-enabled").checked = false;
        $("festival-details").open = false;
        for (const kind of ["festival", "artist"]) {
            $(kind + "-results").replaceChildren();
            status(kind + "-status", "");
        }
        $("setlist-results").replaceChildren();
        status("setlist-status", "");

        $("mode").value = "solo";
        updateModeHint();

        updateAddButtons();

        updateFilters();

        status(
            "sync-status",
            "Waiting for characters..."
        );

        status(
            "lyrics-status",
            "No track selected"
        );

        status(
            "status",
            "Search for a song."
        );

        status("action-status", "");

        panel.style.display = "none";
    }

    function layout() {

        checkStory();

        if (!isStoryOpen()) {

            root.style.display = "none";
            panel.style.display = "none";
            toggle.setAttribute("aria-expanded", "false");

            return;
        }

        const input = findInput();
        const canSwitchToDo = !input && !!findActionInput() && !!findDoSwitch();
        const send = findSend();
        const connectionStatus = $("connection-status");

        connectionStatus.hidden = !!input && !!send;
        connectionStatus.textContent = canSwitchToDo
            ? "Insert will switch NovelAI to DO mode automatically."
            : !input
            ? "Wait for the Text Adventure action field to become available."
            : !send
                ? "The Send button is not available yet. Wait for the editor to finish loading or generating."
                : "";

        $("insert").disabled = busy;
        $("radio-on").disabled = busy;
        $("radio-off").disabled = busy;
        $("refresh").disabled = !input || !send || send.disabled;
        toggle.setAttribute(
            "aria-expanded",
            String(panel.style.display === "block")
        );

        const rect = send?.getBoundingClientRect();
        const viewport = window.visualViewport;
        const viewportLeft = viewport?.offsetLeft || 0;
        const viewportTop = viewport?.offsetTop || 0;
        const viewportWidth = viewport?.width || innerWidth;
        const viewportHeight = viewport?.height || innerHeight;

        const nativeToolbar = mountInToolbar();

        if (nativeToolbar) {

            root.dataset.floating = "false";
            root.dataset.placement = "native-toolbar";
            root.style.display = "flex";
            fitToolbar(nativeToolbar);

            const anchor = root.getBoundingClientRect();
            const margin = 12;
            const width = Math.max(
                0,
                Math.min(520, viewportWidth - margin * 2)
            );
            const compact = innerWidth <= 600 ||
                matchMedia("(pointer:coarse)").matches;

            panel.style.width = `${width}px`;
            panel.style.left = `${compact
                ? viewportLeft + (viewportWidth - width) / 2
                : Math.max(
                    viewportLeft + margin,
                    Math.min(
                        anchor.right - width,
                        viewportLeft + viewportWidth - width - margin
                    )
                )
            }px`;
            panel.style.bottom = `${Math.max(
                margin,
                innerHeight - (compact
                    ? viewportTop + viewportHeight - margin
                    : anchor.top - 10)
            )}px`;
            panel.style.maxHeight = `${Math.max(
                0,
                (compact ? viewportTop + viewportHeight : anchor.top - 10) -
                    viewportTop - margin * 2
            )}px`;

            return;
        }

        root.dataset.placement = "waiting";
        root.dataset.floating = "false";
        root.style.display = "none";

        const margin = 12;
        const width = Math.max(0, Math.min(520, viewportWidth - margin * 2));

        panel.style.width = `${width}px`;
        panel.style.left = `${viewportLeft + (viewportWidth - width) / 2}px`;
        panel.style.bottom = `${Math.max(
            margin,
            innerHeight - viewportTop - viewportHeight + margin
        )}px`;
        panel.style.maxHeight = `${Math.max(0, viewportHeight - margin * 2)}px`;
    }

    let scheduled = false;

    function scheduleLayout() {

        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {

            scheduled = false;

            layout();
        });
    }

    toggle.onclick = event => {

        event.preventDefault();
        event.stopPropagation();

        if (!isStoryOpen()) {
            layout();
            return;
        }

        panel.style.display =
            panel.style.display === "block"
                ? "none"
                : "block";

        if (panel.style.display === "block") {

            scan(document.body);
        }

        scheduleLayout();
    };

    $("close").onclick = () => {

        panel.style.display = "none";
    };

    document.addEventListener(
        "pointerdown",
        event => {

            if (
                !panel.contains(event.target) &&
                !root.contains(event.target)
            ) {

                panel.style.display = "none";
            }
        }
    );

    panel.addEventListener(
        "keydown",
        event => {

            event.stopPropagation();
        }
    );

    panel.addEventListener(
        "click",
        event => {

            event.stopPropagation();
        }
    );

    new MutationObserver(mutations => {

        if (mutations.some(mutation =>
            !panel.contains(mutation.target) &&
            !root.contains(mutation.target)
        )) {

            scheduleLayout();
        }

    }).observe(document.body,{
        childList:true,
        subtree:true
    });

    window.addEventListener(
        "resize",
        scheduleLayout
    );

    window.visualViewport?.addEventListener(
        "resize",
        scheduleLayout
    );

    window.visualViewport?.addEventListener(
        "scroll",
        scheduleLayout
    );

    window.addEventListener(
        "popstate",
        scheduleLayout
    );

    window.addEventListener(
        "hashchange",
        scheduleLayout
    );

    window.addEventListener(
        "scroll",
        scheduleLayout,
        true
    );

    setInterval(scheduleLayout,500);

    setInterval(() => {

        if (
            isStoryOpen()
        ) {

            scan(document.body);
        }

    },1000);

    layout();
    scan(document.body);

    launchState.open = () => {

        if (!isStoryOpen()) {
            throw new Error("Open a NovelAI story first.");
        }

        panel.style.display = "block";
        scan(document.body);
        layout();
    };

    console.info(
        `[RES ${VERSION}] Initialized`
    );

});
