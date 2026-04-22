// === ELEMENTS ===
const display = document.getElementById('display');
const historyDisplay = document.getElementById('historyDisplay');
const buttons = document.querySelectorAll('.btn');
const hamburger = document.getElementById('hamburger');
const closeMenu = document.getElementById('closeMenu');
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('overlay');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');
const darkToggle = document.getElementById('darkToggle');
const darkToggleMenu = document.getElementById('darkToggleMenu');
const micBtn = document.getElementById('micBtn');

// === VARIABLES ===
let currentInput = '';
let previousInput = '';
let operator = null;
let history = [];

// === CALCULATOR FUNCTIONS ===
function appendNumber(number) {
    if (number === '.' && currentInput.includes('.')) return;
    currentInput += number;
    updateDisplay();
}

function chooseOperator(op) {
    if (currentInput === '') return;
    if (previousInput !== '') calculate();
    operator = op;
    previousInput = currentInput;
    currentInput = '';
    updateDisplay();
}

function calculate() {
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    if (isNaN(prev) || isNaN(current)) return;

    let result;
    switch (operator) {
        case '+': result = prev + current; break;
        case '-': result = prev - current; break;
        case '*': result = prev * current; break;
        case '/': result = current === 0 ? 'Error' : prev / current; break;
        default: return;
    }

    addToHistory(`${previousInput} ${operator} ${currentInput} = ${result}`);
    currentInput = result.toString();
    operator = null;
    previousInput = '';
    updateDisplay();
}

function clear() {
    currentInput = '';
    previousInput = '';
    operator = null;
    updateDisplay();
}

function backspace() {
    currentInput = currentInput.slice(0, -1);
    updateDisplay();
}

function updateDisplay() {
    display.textContent = currentInput || '0';
    historyDisplay.textContent = previousInput ? `${previousInput} ${operator || ''}` : 'Ready';
}

// === HISTORY FUNCTIONS ===
function addToHistory(entry) {
    history.push(entry);
    displayHistory();
}

function displayHistory() {
    historyList.innerHTML = '';
    history.slice().reverse().forEach(item => {
        const li = document.createElement('li');
        li.textContent = item;
        li.className = 'p-2 bg-gray-100 dark:bg-gray-700 rounded';
        historyList.appendChild(li);
    });
}

function clearHistory() {
    history = [];
    displayHistory();
}

// === DARK MODE ===
function toggleDarkMode() {
    document.documentElement.classList.toggle('dark');
}

// === SIDEBAR ===
function toggleSidebar() {
    sidebar.classList.toggle('translate-x-full');
    overlay.classList.toggle('hidden');
}

// // === VOICE INPUT ===
// function startVoiceInput() {
//     if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
//         alert('Speech recognition not supported in this browser.');
//         return;
//     }

//     const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
//     recognition.lang = 'en-US';
//     recognition.interimResults = false;
//     recognition.maxAlternatives = 1;

//     recognition.onresult = (event) => {
//         const transcript = event.results[0][0].transcript.toLowerCase();
//         processVoiceInput(transcript);
//     };

//     recognition.onerror = (event) => {
//         console.error('Speech recognition error:', event.error);
//     };

//     recognition.start();
// }

// function processVoiceInput(transcript) {
//     const words = transcript.toLowerCase().split(' ');

//     // Replace Hindi words with English equivalents
//     let normalized = transcript
//         .replace(/ka/g, '')                     // remove filler "ka"
//         .replace(/karo|kar do|nikalo/g, 'equals')
//         .replace(/jodo|plus karo|add karo|plus/g, 'plus')
//         .replace(/ghatao|minus karo|subtract karo|minus/g, 'minus')
//         .replace(/guna|multiply karo|into|times/g, 'times')
//         .replace(/bhaag|divide karo|se divide/g, 'divide')
//         .replace(/barabar|equals|equal/g, 'equals')
//         .replace(/clear karo|reset karo|saaf karo|clear/g, 'clear')
//         .trim();

//     const tokens = normalized.split(' ');

//     tokens.forEach(word => {
//         if (!isNaN(word)) {
//             appendNumber(word);
//         } else if (['plus', 'add', '+'].includes(word)) {
//             chooseOperator('+');
//         } else if (['minus', 'subtract', '-'].includes(word)) {
//             chooseOperator('-');
//         } else if (['times', 'multiply', 'guna', '*', 'x'].includes(word)) {
//             chooseOperator('*');
//         } else if (['divide', '/', 'over', 'bhaag'].includes(word)) {
//             chooseOperator('/');
//         } else if (['equals', 'equal', 'barabar'].includes(word)) {
//             calculate();
//         } else if (['clear', 'reset', 'saaf'].includes(word)) {
//             clear();
//         }
//     });
// }


// === VOICE INPUT (with feedback UI) ===
// function startVoiceInput() {
//     if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
//         alert('Speech recognition not supported in this browser.');
//         return;
//     }

//     const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
//     recognition.lang = 'en-IN'; // Better for Hinglish + English mix
//     recognition.interimResults = true;
//     recognition.maxAlternatives = 1;

//     const voiceFeedback = document.getElementById('voice-feedback');

//     recognition.onstart = () => {
//         voiceFeedback.textContent = '🎤 Listening...';
//         voiceFeedback.style.color = '#0ea5e9'; // sky blue color
//     };

//     recognition.onresult = (event) => {
//         let interimTranscript = '';
//         let finalTranscript = '';

//         for (let i = event.resultIndex; i < event.results.length; ++i) {
//             const transcript = event.results[i][0].transcript;
//             if (event.results[i].isFinal) {
//                 finalTranscript += transcript;
//             } else {
//                 interimTranscript += transcript;
//             }
//         }

//         // Live feedback while speaking
//         if (interimTranscript) {
//             voiceFeedback.textContent = '🗣️ ' + interimTranscript;
//             voiceFeedback.style.color = '#22c55e'; // green
//         }

//         // Final result
//         if (finalTranscript) {
//             const transcript = finalTranscript.toLowerCase();
//             voiceFeedback.textContent = '✅ You said: ' + transcript;
//             voiceFeedback.style.color = '#10b981';
//             processVoiceInput(transcript);
//         }
//     };

//     recognition.onerror = (event) => {
//         console.error('Speech recognition error:', event.error);
//         voiceFeedback.textContent = '❌ Error: ' + event.error;
//         voiceFeedback.style.color = '#ef4444';
//     };

//     recognition.onend = () => {
//         if (voiceFeedback.textContent === '🎤 Listening...') {
//             voiceFeedback.textContent = 'Tap 🎤 again to speak';
//             voiceFeedback.style.color = '#9ca3af';
//         }
//     };

//     recognition.start();
// }

// === VOICE INPUT WITH ANIMATION ===
function startVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Speech recognition not supported in this browser.');
        return;
    }

    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    const voiceFeedback = document.getElementById('voice-feedback');
    const voiceWave = document.getElementById('voice-wave');

    recognition.onstart = () => {
        voiceFeedback.textContent = '🎤 Listening...';
        voiceFeedback.style.color = '#0ea5e9';
        voiceWave.classList.remove('hidden');
    };

    recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        if (interimTranscript) {
            voiceFeedback.textContent = '🗣️ ' + interimTranscript;
            voiceFeedback.style.color = '#22c55e';
        }

        if (finalTranscript) {
            const transcript = finalTranscript.toLowerCase();
            voiceFeedback.textContent = '✅ You said: ' + transcript;
            voiceFeedback.style.color = '#10b981';
            voiceWave.classList.add('hidden');
            processVoiceInput(transcript);
        }
    };

    recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        voiceFeedback.textContent = '❌ Error: ' + event.error;
        voiceFeedback.style.color = '#ef4444';
        voiceWave.classList.add('hidden');
    };

    recognition.onend = () => {
        voiceWave.classList.add('hidden');
        if (voiceFeedback.textContent === '🎤 Listening...') {
            voiceFeedback.textContent = 'Tap 🎤 again to speak';
            voiceFeedback.style.color = '#9ca3af';
        }
    };

    recognition.start();
}

function processVoiceInput(transcript) {
    // Replace Hindi words with English equivalents
    let normalized = transcript
        .replace(/ka/g, '') // remove filler "ka"
        .replace(/karo|kar do|nikalo/g, 'equals')
        .replace(/jodo|plus karo|add karo|plus/g, 'plus')
        .replace(/ghatao|minus karo|subtract karo|minus/g, 'minus')
        .replace(/guna|multiply karo|into|times/g, 'times')
        .replace(/bhaag|divide karo|se divide/g, 'divide')
        .replace(/barabar|equals|equal/g, 'equals')
        .replace(/clear karo|reset karo|saaf karo|clear/g, 'clear')
        .trim();

    const tokens = normalized.split(' ');

    tokens.forEach(word => {
        if (!isNaN(word)) {
            appendNumber(word);
        } else if (['plus', 'add', '+'].includes(word)) {
            chooseOperator('+');
        } else if (['minus', 'subtract', '-'].includes(word)) {
            chooseOperator('-');
        } else if (['times', 'multiply', 'guna', '*', 'x'].includes(word)) {
            chooseOperator('*');
        } else if (['divide', '/', 'over', 'bhaag'].includes(word)) {
            chooseOperator('/');
        } else if (['equals', 'equal', 'barabar'].includes(word)) {
            calculate();
        } else if (['clear', 'reset', 'saaf'].includes(word)) {
            clear();
        }
    });
}


// === KEYBOARD INPUT FEATURE ===
document.addEventListener('keydown', (e) => {
    const key = e.key;

    if (!isNaN(key)) {
        appendNumber(key);
    } else if (key === '.') {
        appendNumber('.');
    } else if (['+', '-', '*', '/'].includes(key)) {
        chooseOperator(key);
    } else if (key === 'Enter' || key === '=') {
        calculate();
    } else if (key === 'Backspace') {
        backspace();
    } else if (key === 'Delete' || key.toLowerCase() === 'c') {
        clear();
    }
});

// === EVENT LISTENERS ===
buttons.forEach(button => {
    button.addEventListener('click', () => {
        const value = button.textContent.trim();
        if (!isNaN(value) || value === '.') appendNumber(value);
        else if (['+', '-', '*', '/'].includes(value)) chooseOperator(value);
        else if (value === '=') calculate();
        else if (value === 'C') clear();
        else if (value === '⌫') backspace();
    });
});

hamburger.addEventListener('click', toggleSidebar);
closeMenu.addEventListener('click', toggleSidebar);
overlay.addEventListener('click', toggleSidebar);
clearHistoryBtn.addEventListener('click', clearHistory);
darkToggle.addEventListener('click', toggleDarkMode);
darkToggleMenu.addEventListener('click', toggleDarkMode);
micBtn.addEventListener('click', startVoiceInput);

// === INITIALIZE ===
updateDisplay();
