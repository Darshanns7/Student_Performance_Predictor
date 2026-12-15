const form = document.getElementById("predictionForm");

const predictBtn = document.getElementById("predictBtn");
const buttonText = document.getElementById("buttonText");
const buttonArrow = document.getElementById("buttonArrow");

const emptyState = document.getElementById("emptyState");
const loadingState = document.getElementById("loadingState");
const resultContent = document.getElementById("resultContent");
const errorState = document.getElementById("errorState");

const predictedScore = document.getElementById("predictedScore");
const scoreProgress = document.getElementById("scoreProgress");

const aiStatus = document.getElementById("aiStatus");
const aiModelText = document.getElementById("aiModelText");
const aiExplanation = document.getElementById("aiExplanation");
const errorMessage = document.getElementById("errorMessage");


// API endpoint.
// The frontend should be served from the same Flask application.
const API_URL = "/predict";


// All 19 model features in their expected names.
const numericalFeatures = [
    "Hours_Studied",
    "Attendance",
    "Sleep_Hours",
    "Previous_Scores",
    "Tutoring_Sessions",
    "Physical_Activity"
];

const categoricalFeatures = [
    "Parental_Involvement",
    "Access_to_Resources",
    "Extracurricular_Activities",
    "Motivation_Level",
    "Internet_Access",
    "Family_Income",
    "Teacher_Quality",
    "School_Type",
    "Peer_Influence",
    "Learning_Disabilities",
    "Parental_Education_Level",
    "Distance_from_Home",
    "Gender"
];


// Collect and validate all form values.
function collectStudentData() {

    const studentData = {};

    for (const feature of numericalFeatures) {

        const input = document.getElementById(feature);
        const value = input.value.trim();

        if (value === "") {
            throw new Error(`${feature} is required.`);
        }

        const numberValue = Number(value);

        if (!Number.isFinite(numberValue)) {
            throw new Error(`${feature} must be a valid number.`);
        }

        studentData[feature] = numberValue;
    }

    for (const feature of categoricalFeatures) {

        const input = document.getElementById(feature);
        const value = input.value.trim();

        if (!value) {
            throw new Error(`${feature} is required.`);
        }

        studentData[feature] = value;
    }

    return studentData;
}


// Show the relevant result state.
function showState(state) {

    emptyState.classList.add("hidden");
    loadingState.classList.add("hidden");
    resultContent.classList.add("hidden");
    errorState.classList.add("hidden");

    if (state === "empty") {
        emptyState.classList.remove("hidden");
    }

    if (state === "loading") {
        loadingState.classList.remove("hidden");
    }

    if (state === "result") {
        resultContent.classList.remove("hidden");
    }

    if (state === "error") {
        errorState.classList.remove("hidden");
    }
}


// Escape HTML to prevent untrusted AI text from becoming executable HTML.
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// Render the basic Markdown formatting returned by Gemini.
// HTML is escaped before formatting is applied.
function renderMarkdown(markdown) {

    let safe = escapeHTML(markdown || "");

    safe = safe.replace(/^### (.+)$/gm, "<h3>$1</h3>");
    safe = safe.replace(/^## (.+)$/gm, "<h2>$1</h2>");
    safe = safe.replace(/^# (.+)$/gm, "<h1>$1</h1>");

    safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\*(.+?)\*/g, "<em>$1</em>");

    const lines = safe.split("\n");
    let output = "";
    let insideList = false;

    for (const line of lines) {

        const trimmed = line.trim();

        if (trimmed.startsWith("* ") || trimmed.startsWith("- ")) {

            if (!insideList) {
                output += "<ul>";
                insideList = true;
            }

            output += `<li>${trimmed.substring(2)}</li>`;
        } else {

            if (insideList) {
                output += "</ul>";
                insideList = false;
            }

            if (trimmed !== "") {
                output += `<p>${trimmed}</p>`;
            }
        }
    }

    if (insideList) {
        output += "</ul>";
    }

    return output;
}


// Display the prediction and AI explanation.
function displayResults(data) {

    const score = Number(data.predicted_exam_score);

    if (!Number.isFinite(score)) {
        throw new Error("The backend returned an invalid prediction.");
    }

    predictedScore.textContent = score.toFixed(2);

    // Progress indicator is visually capped at 100%.
    const progress = Math.max(0, Math.min(100, score));
    scoreProgress.style.width = `${progress}%`;

    const aiSucceeded = data.ai_status === "success";

    aiStatus.textContent = aiSucceeded
        ? "Gemini AI Generated"
        : "Fallback Explanation";

    aiStatus.classList.toggle("fallback", !aiSucceeded);

    aiModelText.textContent = aiSucceeded
        ? `AI Model: ${data.ai_model || "Gemini"}`
        : "AI service unavailable. Random Forest prediction is still available.";

    aiExplanation.innerHTML = renderMarkdown(
        data.ai_explanation || "No explanation was returned."
    );

    showState("result");
}


// Main prediction handler.
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    let studentData;

    try {
        studentData = collectStudentData();
    } catch (error) {
        errorMessage.textContent = error.message;
        showState("error");
        return;
    }

    predictBtn.disabled = true;
    buttonText.textContent = "Analyzing...";
    buttonArrow.textContent = "⌛";

    showState("loading");

    try {

        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(studentData)
        });

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error(
                data.message || `Server returned HTTP ${response.status}.`
            );
        }

        displayResults(data);

    } catch (error) {

        errorMessage.textContent =
            error.message.includes("Failed to fetch")
                ? "Unable to connect to the backend. Please check whether the Flask server is running."
                : error.message;

        showState("error");

    } finally {

        predictBtn.disabled = false;
        buttonText.textContent = "Generate Prediction";
        buttonArrow.textContent = "→";
    }
});


// Clear the form and reset the result panel.
document.getElementById("resetBtn").addEventListener("click", function() {

    form.reset();

    scoreProgress.style.width = "0%";
    predictedScore.textContent = "--";

    aiExplanation.innerHTML = "";
    aiModelText.textContent = "";

    showState("empty");
});


// Initial state.
showState("empty");
