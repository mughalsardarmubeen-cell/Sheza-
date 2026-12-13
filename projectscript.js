document.addEventListener("DOMContentLoaded", () => {

    const $ = (selector) => document.querySelector(selector);
    const $$ = (selector) => [...document.querySelectorAll(selector)];

    // Local Storage Functions
    const read = (key, fallback) => {
        try {
            return JSON.parse(localStorage.getItem(key)) ?? fallback;
        } catch {
            return fallback;
        }
    };

    const save = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    };


    // NAVIGATION
    function showPage(pageName) {

        const target = document.getElementById(pageName);

        if (!target) return;

        $$(".page").forEach(page => {
            page.classList.toggle("active", page.id === pageName);
        });

        $$(".nav-link").forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.page === pageName
            );
        });

        $("#navLinks").classList.remove("open");

        $("#menuToggle").setAttribute("aria-expanded", "false");
        $("#menuToggle").textContent = "☰";

        $("#settingsPanel").hidden = true;

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        if (pageName === "dashboard") {
            updateDashboard();
        }
    }


    $$("[data-page]").forEach(link => {

        link.addEventListener("click", event => {

            event.preventDefault();

            showPage(link.dataset.page);

        });

    });


    $$("[data-go]").forEach(button => {

        button.addEventListener("click", () => {

            showPage(button.dataset.go);

        });

    });


    // HAMBURGER MENU
    $("#menuToggle").addEventListener("click", () => {

        const open = $("#navLinks").classList.toggle("open");

        $("#menuToggle").textContent = open ? "✕" : "☰";

        $("#menuToggle").setAttribute(
            "aria-expanded",
            String(open)
        );

    });


    // PROFILE SETTINGS
    let profile = read("cbProfile", {
        name: "",
        email: ""
    });

    $("#profileName").value = profile.name;
    $("#profileEmail").value = profile.email;


    $("#saveProfile").addEventListener("click", () => {

        profile = {
            name: $("#profileName").value.trim(),
            email: $("#profileEmail").value.trim()
        };

        save("cbProfile", profile);

        updateDashboard();

        alert("Profile saved successfully!");

    });


    // THEME SETTINGS
    if (localStorage.getItem("cbTheme") === "dark") {

        document.body.classList.add("dark");

    }


    $("#themeBtn").addEventListener("click", () => {

        document.body.classList.toggle("dark");

        localStorage.setItem(
            "cbTheme",
            document.body.classList.contains("dark") ? "dark" : "light"
        );

    });


    // SETTINGS BUTTON
    $("#settingsBtn").addEventListener("click", () => {

        $("#settingsPanel").hidden = !$("#settingsPanel").hidden;

    });


    // CAREER QUIZ
    const careerNames = {

        tech: "Technology – Software Developer",

        design: "Creative Design – Graphic Designer",

        business: "Business – Business Manager",

        science: "Science – Research Scientist"

    };


    const savedCareer = localStorage.getItem("cbCareer") || "";


    $("#careerQuiz").addEventListener("submit", event => {

        event.preventDefault();

        const counts = {
            tech: 0,
            design: 0,
            business: 0,
            science: 0
        };


        ["q1", "q2", "q3"].forEach(question => {

            const answer = $(`input[name="${question}"]:checked`);

            if (answer) {

                counts[answer.value]++;

            }

        });


        const winner = Object.keys(counts).sort(
            (a, b) => counts[b] - counts[a]
        )[0];


        const result = careerNames[winner];

        localStorage.setItem("cbCareer", result);


        $("#quizResult").innerHTML = `
            <strong>Your suggested field:</strong> ${result}
            <br>
            <span>
                Explore this field in the Careers section and start
                adding learning goals to your roadmap.
            </span>
        `;

        updateDashboard();

    });


    if (savedCareer) {

        $("#quizResult").innerHTML = `
            <strong>Your saved recommendation:</strong> ${savedCareer}
        `;

    }


    // ROADMAP TASKS
    let tasks = read("cbTasks", []);


    function renderTasks() {

        const list = $("#taskList");

        list.innerHTML = "";


        if (!tasks.length) {

            list.innerHTML = `
                <li class="muted">
                    No goals added yet. Add your first learning goal above.
                </li>
            `;

        }


        tasks.forEach((task, index) => {

            const li = document.createElement("li");

            if (task.done) {

                li.classList.add("done");

            }


            // Checkbox
            const check = document.createElement("input");

            check.type = "checkbox";

            check.checked = task.done;

            check.setAttribute(
                "aria-label",
                "Mark task complete"
            );


            check.addEventListener("change", () => {

                tasks[index].done = check.checked;

                save("cbTasks", tasks);

                renderTasks();

            });


            // Task Text
            const text = document.createElement("span");

            text.className = "task-text";

            text.textContent = task.text;


            // Delete Button
            const del = document.createElement("button");

            del.className = "delete-task";

            del.textContent = "Delete";

            del.type = "button";


            del.addEventListener("click", () => {

                tasks.splice(index, 1);

                save("cbTasks", tasks);

                renderTasks();

            });


            li.append(check, text, del);

            list.append(li);

        });


        // Progress Calculation
        const completed = tasks.filter(
            task => task.done
        ).length;


        const percent = tasks.length
            ? Math.round((completed / tasks.length) * 100)
            : 0;


        $("#roadmapPercent").textContent = percent + "%";

        $("#roadmapBar").style.width = percent + "%";


        updateDashboard();

    }


    // ADD NEW TASK
    $("#taskForm").addEventListener("submit", event => {

        event.preventDefault();

        const text = $("#taskInput").value.trim();

        if (!text) return;


        tasks.push({
            text: text,
            done: false
        });


        save("cbTasks", tasks);

        $("#taskInput").value = "";

        renderTasks();

    });


    // DASHBOARD
    function updateDashboard() {

        const currentProfile = read("cbProfile", {
            name: "",
            email: ""
        });


        const currentTasks = read("cbTasks", []);


        const done = currentTasks.filter(
            task => task.done
        ).length;


        const percent = currentTasks.length
            ? Math.round((done / currentTasks.length) * 100)
            : 0;


        $("#dashboardName").textContent =
            currentProfile.name || "Student";


        $("#dashboardEmail").textContent =
            currentProfile.email || "Add your profile in Settings";


        $("#dashboardCareer").textContent =
            localStorage.getItem("cbCareer") || "Not completed";


        $("#dashboardProgress").textContent =
            percent + "%";

    }


    // LOAD SAVED TASKS AND DASHBOARD DATA
    renderTasks();

    updateDashboard();


    // CONTACT FORM
    $("#contactForm").addEventListener("submit", event => {

        event.preventDefault();

        $("#contactStatus").textContent =
            "Thank you! Your message has been received in this demo.";

        $("#contactForm").reset();

    });

});