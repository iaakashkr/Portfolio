(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // My time vs. the visitor's time
    const MY_TZ = "Asia/Kolkata";
    const tMe = document.getElementById("t-me");
    const tYou = document.getElementById("t-you");
    const youLabel = document.getElementById("you-label");
    const tDiff = document.getElementById("t-diff");
    const dotMe = document.getElementById("dot-me");
    const dotYou = document.getElementById("dot-you");
    const yourTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    const fmt = (tz) => new Intl.DateTimeFormat([], { hour: "2-digit", minute: "2-digit", timeZone: tz });
    const fmtMe = fmt(MY_TZ);
    const fmtYou = fmt(yourTz);
    const hourIn = (tz, d) => {
        const p = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).formatToParts(d);
        return Number(p.find((x) => x.type === "hour").value) + Number(p.find((x) => x.type === "minute").value) / 60;
    };
    const offsetMin = (tz, d) => {
        const local = new Date(d.toLocaleString("en-US", { timeZone: tz }));
        const utc = new Date(d.toLocaleString("en-US", { timeZone: "UTC" }));
        return Math.round((local - utc) / 60000);
    };
    const city = (tz) => (tz.split("/").pop() || tz).replace(/_/g, " ");

    const tick = () => {
        const now = new Date();
        tMe.textContent = fmtMe.format(now);
        tYou.textContent = fmtYou.format(now);
        dotMe.style.left = (hourIn(MY_TZ, now) / 24) * 100 + "%";
        dotYou.style.left = (hourIn(yourTz, now) / 24) * 100 + "%";

        const diff = offsetMin(MY_TZ, now) - offsetMin(yourTz, now);
        const same = diff === 0;
        youLabel.parentElement.hidden = same;
        dotYou.hidden = same;
        if (same) {
            tDiff.textContent = "Same time zone as you.";
            return;
        }
        youLabel.textContent = "You · " + city(yourTz);
        const h = Math.floor(Math.abs(diff) / 60);
        const m = Math.abs(diff) % 60;
        const gap = (h ? h + "h" : "") + (h && m ? " " : "") + (m ? m + "m" : "");
        const meHour = hourIn(MY_TZ, now);
        const awake = meHour >= 8 && meHour < 23;
        tDiff.textContent = `I'm ${gap} ${diff > 0 ? "ahead of" : "behind"} you. ` + (awake ? "Probably awake." : "Probably asleep, I'll reply in the morning.");
    };
    tick();
    setInterval(tick, 30000);

    // Email: a small menu instead of relying on a mail app being set up
    const pop = document.getElementById("mail-pop");
    const copyBtn = document.getElementById("mail-copy");
    const address = pop.querySelector(".mail-addr").textContent.trim();
    const closePop = () => (pop.hidden = true);
    document.querySelectorAll("a[data-email]").forEach((a) =>
        a.addEventListener("click", (e) => {
            e.preventDefault();
            const r = a.getBoundingClientRect();
            pop.hidden = false;
            const vw = document.documentElement.clientWidth;
            const vh = window.innerHeight;
            pop.style.left = Math.max(12, Math.min(r.left, vw - pop.offsetWidth - 12)) + "px";
            const below = r.bottom + 8;
            pop.style.top = (below + pop.offsetHeight > vh - 12 ? r.top - pop.offsetHeight - 8 : below) + "px";
            copyBtn.focus({ preventScroll: true });
        })
    );
    copyBtn.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(address);
            copyBtn.textContent = "Copied";
        } catch {
            const range = document.createRange();
            range.selectNodeContents(pop.querySelector(".mail-addr"));
            getSelection().removeAllRanges();
            getSelection().addRange(range);
            copyBtn.textContent = "Selected";
        }
        setTimeout(() => (copyBtn.textContent = "Copy"), 1600);
    });
    document.addEventListener("click", (e) => {
        if (!pop.hidden && !pop.contains(e.target) && !e.target.closest("a[data-email]")) closePop();
    });
    document.addEventListener("keydown", (e) => e.key === "Escape" && closePop());
    window.addEventListener("scroll", closePop, { passive: true });

    // Highlight the section in view in the side nav
    const links = [...document.querySelectorAll(".toc a")];
    links.forEach((a) =>
        a.addEventListener("click", () => {
            links.forEach((l) => l.classList.toggle("active", l === a));
            const h = document.querySelector(a.hash + " h2");
            if (h) {
                h.classList.remove("flash");
                void h.offsetWidth;
                h.classList.add("flash");
            }
        })
    );
    const spy = new IntersectionObserver(
        (entries) => {
            entries.forEach((e) => {
                if (!e.isIntersecting) return;
                links.forEach((a) => a.classList.toggle("active", a.hash === "#" + e.target.id));
            });
        },
        { rootMargin: "-35% 0px -60% 0px" }
    );
    links.forEach((a) => {
        const s = document.querySelector(a.hash);
        if (s) spy.observe(s);
    });

    // Fade sections in once
    const reveal = new IntersectionObserver(
        (entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add("in");
                    reveal.unobserve(e.target);
                }
            });
        },
        { threshold: 0.08 }
    );
    document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));

    // Question -> SQL demo (made-up schema and numbers)
    const examples = [
        {
            q: "Which branches had the most overdue loans last month?",
            sql: [
                "SELECT b.branch_name, COUNT(*) AS overdue_loans",
                "FROM loans l",
                "JOIN branches b ON b.id = l.branch_id",
                "WHERE l.status = 'overdue'",
                "  AND l.due_date >= date_trunc('month', now()) - interval '1 month'",
                "  AND l.due_date <  date_trunc('month', now())",
                "GROUP BY b.branch_name",
                "ORDER BY overdue_loans DESC",
                "LIMIT 3;",
            ],
            head: ["branch_name", "overdue_loans"],
            rows: [["Hubballi", "142"], ["Mysuru", "118"], ["Belagavi", "97"]],
        },
        {
            q: "What is the average loan size by region this quarter?",
            sql: [
                "SELECT r.region, ROUND(AVG(l.amount), 0) AS avg_loan",
                "FROM loans l",
                "JOIN branches b ON b.id = l.branch_id",
                "JOIN regions r ON r.id = b.region_id",
                "WHERE l.disbursed_on >= date_trunc('quarter', now())",
                "GROUP BY r.region",
                "ORDER BY avg_loan DESC;",
            ],
            head: ["region", "avg_loan"],
            rows: [["North", "48,200"], ["South", "45,900"], ["West", "41,300"]],
        },
        {
            q: "How many new customers joined in March?",
            sql: [
                "SELECT COUNT(*) AS new_customers",
                "FROM customers",
                "WHERE created_at >= '2026-03-01'",
                "  AND created_at <  '2026-04-01';",
            ],
            head: ["new_customers"],
            rows: [["3,814"]],
        },
    ];

    const qEl = document.getElementById("q-text");
    const sqlEl = document.getElementById("sql");
    const checkEl = document.getElementById("check");
    const rowsEl = document.getElementById("rows");
    const steps = [...document.querySelectorAll(".demo-steps span")];
    const demo = document.querySelector(".demo");
    if (!qEl) return;

    const KEYWORDS = /\b(SELECT|FROM|JOIN|ON|WHERE|AND|GROUP BY|ORDER BY|LIMIT|AS|DESC|COUNT|AVG|ROUND|interval|date_trunc|now)\b/g;
    const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const highlight = (line) =>
        escape(line)
            .replace(/('[^']*')/g, '<span class="s">$1</span>')
            .replace(KEYWORDS, '<span class="k">$1</span>');

    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    let paused = false;
    demo.addEventListener("mouseenter", () => (paused = true));
    demo.addEventListener("mouseleave", () => (paused = false));
    const waitWhilePaused = async () => {
        while (paused) await sleep(200);
    };
    const setStep = (n) => steps.forEach((s, i) => s.classList.toggle("on", i <= n));

    const renderRows = (ex) => {
        rowsEl.innerHTML =
            "<tr>" + ex.head.map((h) => `<th>${h}</th>`).join("") + "</tr>" +
            ex.rows.map((r, i) => `<tr style="animation-delay:${(i + 1) * 110}ms">` + r.map((c) => `<td>${c}</td>`).join("") + "</tr>").join("");
    };

    const showStatic = (ex) => {
        qEl.textContent = ex.q;
        sqlEl.innerHTML = ex.sql.map((l) => `<span class="ln" style="opacity:1;transform:none">${highlight(l)}</span>`).join("");
        checkEl.textContent = "✓ validated against schema";
        renderRows(ex);
        setStep(3);
    };

    if (reduceMotion) {
        showStatic(examples[0]);
        return;
    }

    const run = async () => {
        for (let i = 0; ; i = (i + 1) % examples.length) {
            const ex = examples[i];
            qEl.textContent = "";
            sqlEl.innerHTML = "";
            checkEl.textContent = "";
            rowsEl.innerHTML = "";
            setStep(-1);

            for (const ch of ex.q) {
                qEl.textContent += ch;
                await sleep(28 + Math.random() * 30);
            }
            await sleep(350);
            setStep(0);
            await sleep(500);
            setStep(1);
            for (const line of ex.sql) {
                const span = document.createElement("span");
                span.className = "ln";
                span.innerHTML = highlight(line);
                sqlEl.appendChild(span);
                await sleep(140);
            }
            await sleep(400);
            setStep(2);
            checkEl.textContent = "✓ validated against schema";
            await sleep(600);
            setStep(3);
            renderRows(ex);
            await sleep(4200);
            await waitWhilePaused();
        }
    };

    // Start only when the demo is visible
    const startObs = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) {
            startObs.disconnect();
            run();
        }
    });
    startObs.observe(demo);
})();
