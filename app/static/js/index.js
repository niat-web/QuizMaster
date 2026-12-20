
const quizList = document.getElementById("quiz-list");
const message = document.getElementById("message");
const searchInput = document.getElementById("search-input");
const noResults = document.getElementById("no-results");
const categoryFilter = document.getElementById("category-filter");
const difficultyFilter = document.getElementById("difficulty-filter");

let categoriesLoaded = false;

function addLine(parent, tag, text, className) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) {
        element.className = className;
    }
    parent.appendChild(element);
}

function populateCategories(quizzes) {
    if (!categoryFilter || categoriesLoaded) {
        return;
    }
    const categories = [...new Set(
        quizzes.map(function (quiz) { return quiz.category; }).filter(Boolean)
    )].sort();

    categories.forEach(function (category) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
    categoriesLoaded = true;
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
    const cards = quizList.querySelectorAll(".card");
    if (cards.length === 0) {
        return;
    }
    const query = searchInput.value.trim().toLowerCase();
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
        noResults.hidden = !(query !== "" && visibleCount === 0);
    }
}

if (searchInput) {
    searchInput.addEventListener("input", filterQuizzes);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", loadQuizzes);
}

if (difficultyFilter) {
    difficultyFilter.addEventListener("change", loadQuizzes);
}

async function loadQuizzes() {
    message.textContent = "Loading quizzes...";
    if (noResults) {
        noResults.hidden = true;
    }

    const params = new URLSearchParams();
    const selectedCategory = categoryFilter ? categoryFilter.value : "";
    const selectedDifficulty = difficultyFilter ? difficultyFilter.value : "";

    if (selectedCategory) {
        params.set("category", selectedCategory);
    }
    if (selectedDifficulty) {
        params.set("difficulty", selectedDifficulty);
    }

    const queryString = params.toString();
    const url = queryString ? `/api/quizzes?${queryString}` : "/api/quizzes";

    try {
        const response = await fetch(url);
        if (!response.ok) {
            quizList.innerHTML = "";
            message.textContent = "Could not load quizzes.";
            return;
        }

        const quizzes = await response.json();
        message.textContent = "";
        quizList.innerHTML = "";

        if (!selectedCategory && !selectedDifficulty) {
            populateCategories(quizzes);
        }

        const hasActiveFilters = Boolean(selectedCategory || selectedDifficulty);

        if (quizzes.length === 0) {
            if (hasActiveFilters && noResults) {
                noResults.hidden = false;
            } else {
                message.textContent = "No quizzes yet.";
            }
            return;
        }

        quizzes.forEach(showQuiz);
        filterQuizzes();
    } catch (error) {
        quizList.innerHTML = "";
        message.textContent = "Could not load quizzes.";

    }
}

loadQuizzes();
