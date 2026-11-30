const frame = document.querySelector(".page-content");
const links = document.querySelectorAll(".knappar a");

function findPageLink(page) {
	return Array.from(links).find(link => link.getAttribute("href") === page);
}

function markActivePage(page) {
	for (const link of links) {
		link.classList.toggle("active", link.getAttribute("href") === page);
	}
}

window.addEventListener("message", event => {
	if (event.source === frame.contentWindow && event.data?.type === "page-loaded" &&
		findPageLink(event.data.page)) {
		markActivePage(event.data.page);
	}
});

for (const link of links) {
	link.addEventListener("click", () => markActivePage(link.getAttribute("href")));
}

const requestedPage = new URLSearchParams(window.location.search).get("page");
const initialLink = findPageLink(requestedPage) || links[0];
markActivePage(initialLink.getAttribute("href"));
frame.src = initialLink.getAttribute("href");

const quizQuestions = [
	{
		question: "Vad är den främsta orsaken till att reducera matsvinn?",
		answers: [
			{ text: "Spara pengar på matköp", correct: false },
			{ text: "Minska miljöpåverkan och resursförbrukning", correct: true },
			{ text: "Göra maten bättre smak", correct: false },
			{ text: "Det spelar ingen roll", correct: false }
		]
	},
	{
		question: "Vilken typ av textil har den minsta miljöpåverkan?",
		answers: [
			{ text: "Syntetiska fibrer", correct: false },
			{ text: "Bomull från konventionell odling", correct: false },
			{ text: "Återvunnen eller ekologisk textil", correct: true },
			{ text: "Polyester", correct: false }
		]
	},
	{
		question: "Hur bidrar transportsektorn mest till klimatförändring?",
		answers: [
			{ text: "Genom vattenförbrukning", correct: false },
			{ text: "Genom utsläpp av växthusgaser", correct: true },
			{ text: "Genom bullor", correct: false },
			{ text: "Genom resursutvinning", correct: false }
		]
	},
	{
		question: "Vad kan man göra för att minska nedskräpning?",
		answers: [
			{ text: "Köpa mer enskilt förpackat mat", correct: false },
			{ text: "Använda engångsartiklar flitigt", correct: false },
			{ text: "Implementera effektiv sortering och återvinning", correct: true },
			{ text: "Det går inte att minska nedskräpning", correct: false }
		]
	},
	{
		question: "Vilket är ett av de största miljöproblemen med jordbruket?",
		answers: [
			{ text: "Det använder för mycket vatten och bekämpningsmedel", correct: true },
			{ text: "Det orsakar bullor", correct: false },
			{ text: "Det gör att vi inte kan åka bil", correct: false },
			{ text: "Det påverkar inte miljön", correct: false }
		]
	}
];

let currentQuestionIndex = 0;
let userAnswers = new Map();
let quizActive = false;

const quizModal = document.getElementById("quiz-modal");
const quizBtn = document.getElementById("quiz-btn");
const closeQuizBtn = document.getElementById("close-quiz");
const submitQuizBtn = document.getElementById("submit-quiz");
const restartQuizBtn = document.getElementById("restart-quiz");
const quizContent = document.getElementById("quiz-content");
const quizResults = document.getElementById("quiz-results");

quizBtn.addEventListener("click", () => {
	openQuiz();
});

closeQuizBtn.addEventListener("click", () => {
	closeQuiz();
});

submitQuizBtn.addEventListener("click", () => {
	showResults();
});

restartQuizBtn.addEventListener("click", () => {
	restartQuiz();
});

function validateAllAnswered() {
	for (let i = 0; i < quizQuestions.length; i++) {
		if (!userAnswers.has(i)) {
			return false;
		}
	}
	return true;
}

function updateSubmitButtonState() {
	const allAnswered = validateAllAnswered();
	submitQuizBtn.disabled = !allAnswered;
	submitQuizBtn.classList.toggle("disabled", !allAnswered);
}

function openQuiz() {
	quizActive = true;
	currentQuestionIndex = 0;
	userAnswers.clear();
	quizModal.classList.remove("hidden");
	displayQuestion();
}

function closeQuiz() {
	quizModal.classList.add("hidden");
	quizActive = false;
}

function displayQuestion() {
	const question = quizQuestions[currentQuestionIndex];
	
	let html = `
		<div class="question-card">
			<h3>Fråga ${currentQuestionIndex + 1} av ${quizQuestions.length}</h3>
			<p class="question-text">${question.question}</p>
			<div class="answers-container">
	`;
	
	question.answers.forEach((answer, index) => {
		const isSelected = userAnswers.get(currentQuestionIndex) === index;
		const selectedClass = isSelected ? "selected" : "";
		html += `
			<button class="answer-btn ${selectedClass}" data-index="${index}">
				${answer.text}
			</button>
		`;
	});
	
	html += `</div>`;
	
	if (currentQuestionIndex > 0) {
		html += `<button id="prev-btn" class="btn-nav">← Föregående</button>`;
	}
	
	if (currentQuestionIndex < quizQuestions.length - 1) {
		html += `<button id="next-btn" class="btn-nav">Nästa →</button>`;
	}
	
	html += `</div>`;
	
	quizContent.innerHTML = html;
	
	const answerBtns = document.querySelectorAll(".answer-btn");
	answerBtns.forEach(btn => {
		btn.addEventListener("click", (e) => {
			const index = parseInt(e.target.dataset.index);
			userAnswers.set(currentQuestionIndex, index);
			displayQuestion();
		});
	});
	
	const prevBtn = document.getElementById("prev-btn");
	const nextBtn = document.getElementById("next-btn");
	
	if (prevBtn) {
		prevBtn.addEventListener("click", () => {
			currentQuestionIndex--;
			displayQuestion();
		});
	}
	
	if (nextBtn) {
		nextBtn.addEventListener("click", () => {
			currentQuestionIndex++;
			displayQuestion();
		});
	}
	
	submitQuizBtn.classList.remove("hidden");
	restartQuizBtn.classList.add("hidden");
	updateSubmitButtonState();
}

function showResults() {
	quizContent.classList.add("hidden");
	quizResults.classList.remove("hidden");
	submitQuizBtn.classList.add("hidden");
	restartQuizBtn.classList.add("hidden");
	
	let correctCount = 0;
	let resultsHtml = "<div class='results-list'>";
	
	quizQuestions.forEach((question, index) => {
		const userAnswerIndex = userAnswers.get(index);
		const userAnswer = question.answers[userAnswerIndex];
		const isCorrect = userAnswer && userAnswer.correct;
		
		if (isCorrect) correctCount++;
		
		const statusClass = isCorrect ? "correct" : "incorrect";
		
		resultsHtml += `
			<div class="result-item ${statusClass}">
				<div class="result-content">
					<p class="result-question"><strong>Fråga ${index + 1}:</strong> ${question.question}</p>
					<p class="result-answer"><strong>Ditt svar:</strong> ${userAnswer ? userAnswer.text : "Inte besvarad"}</p>
					<p class="result-correct"><strong>Rätt svar:</strong> ${question.answers.find(a => a.correct).text}</p>
				</div>
			</div>
		`;
	});
	
	resultsHtml += "</div>";
	
	const percentage = Math.round((correctCount / quizQuestions.length) * 100);
	
	quizResults.innerHTML = `
		<div class="results-summary">
			<h3>Quiz Resultat</h3>
			<p class="results-score">Du fick ${correctCount} av ${quizQuestions.length} rätt (${percentage}%)</p>
		</div>
		${resultsHtml}
		<div class="results-footer">
			<button id="restart-results-btn" class="btn-secondary">Starta om</button>
		</div>
	`;
	
	document.getElementById("restart-results-btn").addEventListener("click", () => {
		restartQuiz();
	});
}

function restartQuiz() {
	quizResults.classList.add("hidden");
	quizContent.classList.remove("hidden");
	openQuiz();
}

