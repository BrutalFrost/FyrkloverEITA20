const frame = document.querySelector(".page-content");
const links = document.querySelectorAll(".knappar a");
const header = document.querySelector(".header");

// Map of page colors based on body class --farg value
const pageColors = {
	"Framsida.html": "#AEEB86",  // lightgreen
	"Livsmedel.html": "#83EBA6",  // green
	"Transport.html": "#FFB459",  // darkorange
	"Nedskräpning.html": "#D9C093",  // lightbrown
	"Textil.html": "#FFDB59"  // orang
};

function findPageLink(page) {
	// Search through all navigation links to find one matching the given page URL
	return Array.from(links).find(link => link.getAttribute("href") === page);
}

function markActivePage(page) {
	for (const link of links) {
		link.classList.toggle("active", link.getAttribute("href") === page);
	}
	// Update header button color based on current page
	const pageColor = pageColors[page] || "#AEEB86";
	header.style.setProperty("--farg", pageColor);
}

// The embedded page reports when it loads so the header can follow its active link.
window.addEventListener("message", event => {
	if (event.source === frame.contentWindow && event.data?.type === "page-loaded" &&
		findPageLink(event.data.page)) {
		markActivePage(event.data.page);
	}
});

for (const link of links) {
	// When user clicks a navigation link, update active state and color
	link.addEventListener("click", () => markActivePage(link.getAttribute("href")));
}

// Use a requested page when it matches a header link; otherwise start at the first page.
const requestedPage = new URLSearchParams(window.location.search).get("page");
const initialLink = findPageLink(requestedPage) || links[0];
markActivePage(initialLink.getAttribute("href"));
frame.src = initialLink.getAttribute("href");

const quizQuestions = [
	{
		question: "Vilken faktor påverkar personbilens klimatpåverkan?",
		answers: [
			{ text: "Endast vilken typ av bränsle bilen använder", correct: false },
			{ text: "Vilket bränsle bilen använder, hur många som åker i den och hur ofta den används", correct: true },
			{ text: "Endast hur lång sträcka bilen körs", correct: false },
			{ text: "Bilens ålder, oavsett bränsle och användning", correct: false }
		]
	},
	{
		question: "Vad krävs för att skapa ett långsiktigt hållbart transportsystem?",
		answers: [
			{ text: "Enbart ersätta bensin och diesel bilar med elbilar", correct: false },
			{ text: "Att bygga fler vägar för att minska trängseln", correct: false },
			{ text: "Att enbart utveckla förnybara drivmedel", correct: false },
			{ text: "Att kombinera fossilfria drivmedel med bättre samhällsplanering och ökade möjligheter att cykla och åka kollektivt", correct: true }
		]
	},
	{
		question: "Varför är det ett miljöproblem när vi slänger mat?",
		answers: [
			{ text: "Maten förlorar sina näringsämnen", correct: false },
			{ text: "Det är bara utsläppen från transporten som påverkar miljön", correct: false },
			{ text: "Vatten, energi och odlingsmark har använts i onödan", correct: true },
			{ text: "Det är endast maten som går till spillo", correct: false }
		]
	},
	{
		question: "Vad kan vi själva göra för att minska miljöpåverkan från maten vi handlar?",
		answers: [
			{ text: "Äta mer vegetariskt, handla efter säsong och ta vara på matrester", correct: true },
			{ text: "Handla större mängder mat åt gången", correct: false },
			{ text: "Slänga maten så fort bäst före-datumet passerat", correct: false },
			{ text: "Endast tänka på vilken förpackning maten har", correct: false }
		]
	},
	{
		question: "Vilket material släpper ut mikroplaster vid tvätt?",
		answers: [
			{ text: "Bomull", correct: false },
			{ text: "Polyester", correct: true },
			{ text: "Lyocell", correct: false },
			{ text: "Linne", correct: false }
		]
	},
	{
		question: "Vad är det bästa sättet att minska klädernas miljöpåverkan?",
		answers: [
			{ text: "Köpa nya kläder av ekologisk bomull", correct: false },
			{ text: "Tvätta kläderna oftare", correct: false },
			{ text: "Använda kläderna man redan äger längre", correct: true },
			{ text: "Byta ut hela garderoben mot hållbara material", correct: false }
		]
	},
	{
		question: "Vad kan hända när vi slänger skräp i naturen, som ett hamburgerpapper?",
		answers: [
			{ text: "Det försvinner direkt och påverkar ingenting", correct: false },
			{ text: "Det kan föras med vatten till bäckar, sjöar och havet och skada djur", correct: true },
			{ text: "Det gräs upp av växter", correct: false },
			{ text: "Det blir automatiskt återvunnet", correct: false }
		]
	},
	{
		question: "Hur kan vi minska skräp i naturen enligt Skräpbarometern?",
		answers: [
			{ text: "Det är omöjligt att minska skräp", correct: false },
			{ text: "Endast kommunerna kan lösa problemet", correct: false },
			{ text: "Att använda återanvändningsbara produkter istället för engångsprodukter", correct: true },
			{ text: "Att bara slänga skräp på bättre ställen", correct: false }
		]
	}
];

// Track which question the user is on and their answers to each question
let currentQuestionIndex = 0;
let userAnswers = new Map();  // Stores answer index for each question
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
	// Check if user has answered all questions before allowing submit
	for (let i = 0; i < quizQuestions.length; i++) {
		if (!userAnswers.has(i)) {
			return false;
		}
	}
	return true;
}

function updateSubmitButtonState() {
	// Enable submit button only if all questions have been answered
	const allAnswered = validateAllAnswered();
	submitQuizBtn.disabled = !allAnswered;
	submitQuizBtn.classList.toggle("disabled", !allAnswered);
}

function openQuiz() {
	// Reset quiz to start from the beginning
	quizActive = true;
	currentQuestionIndex = 0;
	userAnswers.clear();  // Remove all previous answers
	quizModal.classList.remove("hidden");
	displayQuestion();
}

function closeQuiz() {
	quizModal.classList.add("hidden");
	quizActive = false;
}

function displayQuestion() {
	// Rebuild the question UI so the selected answer and navigation stay in sync.
	const question = quizQuestions[currentQuestionIndex];
	
	let html = `
		<div class="question-card">
			<h3>Fråga ${currentQuestionIndex + 1} av ${quizQuestions.length}</h3>
			<p class="question-text">${question.question}</p>
			<div class="answers-container">
	`;
	
	question.answers.forEach((answer, index) => {
		// Add a "selected" class if this answer was previously chosen by the user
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
			// Store which answer was selected and redraw the question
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
	// Hide quiz and show results page
	quizContent.classList.add("hidden");
	quizResults.classList.remove("hidden");
	submitQuizBtn.classList.add("hidden");
	restartQuizBtn.classList.add("hidden");
	
	let correctCount = 0;
	let resultsHtml = "<div class='results-list'>";
	
	// Loop through all questions and check user's answers
	quizQuestions.forEach((question, index) => {
		const userAnswerIndex = userAnswers.get(index);
		const userAnswer = question.answers[userAnswerIndex];
		const isCorrect = userAnswer && userAnswer.correct;
		
		if (isCorrect) correctCount++;
		
		// Use different styling class for correct vs incorrect answers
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
	
	// Calculate percentage score
	const percentage = Math.round((correctCount / quizQuestions.length) * 100);
	
	// Build and display the results page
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
	
	// When user clicks restart, start fresh quiz
	document.getElementById("restart-results-btn").addEventListener("click", () => {
		restartQuiz();
	});
}

function restartQuiz() {
	// Return to quiz display from results screen and reset
	quizResults.classList.add("hidden");
	quizContent.classList.remove("hidden");
	openQuiz();
}

