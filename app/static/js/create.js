const message = document.getElementById("message");
const quizForm = document.getElementById("quiz-form");
const questionForm = document.getElementById("question-form");
const questionCount = document.getElementById("question-count");

const questionType = document.getElementById("question-type");
const correctOption = document.getElementById("correct-option");
const optionA = document.getElementById("option-a");
const optionB = document.getElementById("option-b");
const optionC = document.getElementById("option-c");
const optionD = document.getElementById("option-d");
const mcqOptions = document.getElementById("mcq-options");
const trueFalseOptions = document.getElementById("true-false-options");

let quizId = null;
let added = 0;

async function postJson(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || "Request failed");
    }
    return result;
}

function updateQuestionTypeUI() {
    const isTrueFalse = questionType.value === "true_false";
    mcqOptions.hidden = isTrueFalse;
    trueFalseOptions.hidden = !isTrueFalse;

    optionA.required = !isTrueFalse;
    optionB.required = !isTrueFalse;
    optionC.required = !isTrueFalse;
    optionD.required = !isTrueFalse;

    correctOption.innerHTML = isTrueFalse
        ? `<option value="A">True</option><option value="B">False</option>`
        : `<option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option>`;
}

questionType.addEventListener("change", updateQuestionTypeUI);

quizForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";
    try {
        const quiz = await postJson("/api/quizzes", {
            title: document.getElementById("quiz-title").value,
            description: document.getElementById("quiz-description").value,
            category: document.getElementById("quiz-category").value,
            difficulty: document.getElementById("quiz-difficulty").value,
        });
        quizId = quiz.id;
        quizForm.hidden = true;
        questionForm.hidden = false;
        updateQuestionTypeUI();
        message.textContent = "Quiz created. Now add questions.";
    } catch (err) {
        message.textContent = err.message;
    }
});

questionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.textContent = "";

    const selectedType = questionType.value;
    const questionData = {
        text: document.getElementById("question-text").value,
        question_type: selectedType,
        option_a: selectedType === "true_false" ? "True" : optionA.value,
        option_b: selectedType === "true_false" ? "False" : optionB.value,
        correct_option: correctOption.value,
    };
    if (selectedType === "multiple_choice") {
        questionData.option_c = optionC.value;
        questionData.option_d = optionD.value;
    }

    try {
        await postJson("/api/quizzes/" + quizId + "/questions", questionData);
        added += 1;
        questionCount.textContent = added + " question(s) added.";
        questionForm.reset();
        questionType.value = selectedType;
        updateQuestionTypeUI();
    } catch (err) {
        message.textContent = err.message;
    }
});

updateQuestionTypeUI();