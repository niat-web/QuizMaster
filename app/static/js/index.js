
const quizList = document.getElementById("quiz-list");
const message = document.getElementById("message");
const searchInput = document.getElementById("search-input");
const noResults = document.getElementById("no-results");

function addLine(parent, tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) {
        element.className = className;
    }
    parent.appendChild(element);
}

function showQuiz(quiz) {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.title = quiz.title;
    addLine(card, "h2", quiz.title);
    addLine(card, "p", quiz.description);
    addLine(card, "p", "Category: " + quiz.category);
    addLine(card, "p", "Difficulty: " + quiz.difficulty);
    addLine(card, "p", "Questions: " + quiz.question_count);

    const link = document.createElement("a");
    link.className = "button";
    link.href = "/quiz/" + quiz.id;
    link.textContent = "Open quiz";
    card.appendChild(link);
    quizList.appendChild(card);
}

function filterQuizzes() {
    if (!searchInput) {
        return;
    }
    const query = searchInput.value.trim().toLowerCase();
    const cards = quizList.querySelectorAll(".card");
    let visibleCount = 0;

    cards.forEach(function (card) {
        const title = (card.dataset.title || (card.querySelector("h2") ? card.querySelector("h2").textContent : "")).toLowerCase();
        if (query === "" || title.includes(query)) {
            card.hidden = false;
            visibleCount++;
        } else {
            card.hidden = true;
        }
    });

    if (noResults) {
        if (cards.length > 0 && query !== "" && visibleCount === 0) {
            noResults.hidden = false;
        } else {
            noResults.hidden = true;
        }
    }
}

if (searchInput) {
    searchInput.addEventListener("input", filterQuizzes);
}

async function loadQuizzes() {
    message.textContent = "Loading quizzes...";

    try {
        const response = await fetch("/api/quizzes");
        if (!response.ok) {
            message.textContent = "Could not load quizzes.";
            return;
        }

        const quizzes = await response.json();
        message.textContent = "";

        if (quizzes.length === 0) {
            message.textContent = "No quizzes yet.";
        }

        quizzes.forEach(showQuiz);
        filterQuizzes();
    } catch (error) {
        message.textContent = "Could not load quizzes.";
    }
}

loadQuizzes();

const mixedForm = document.getElementById("mixed-quiz-form");
if (mixedForm) {
    mixedForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const count = Number(document.getElementById("mixed-count").value);
        const category = document.getElementById("mixed-category").value;
        const difficulty = document.getElementById("mixed-difficulty").value;

        const body = { count: count };
        if (category) body.category = category;
        if (difficulty) body.difficulty = difficulty;

        const response = await fetch("/api/quizzes/mixed", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        const result = await response.json();
        if (!response.ok) {
            alert(result.error || "Could not generate mixed quiz.");
            return;
        }

        window.location.href = "/quiz/" + result.id;
    });
}

