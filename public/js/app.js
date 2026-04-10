document.addEventListener('DOMContentLoaded', () => {
  const display = document.getElementById('timerDisplay');
  const startButton = document.getElementById('timerStart');
  const pauseButton = document.getElementById('timerPause');
  const resetButton = document.getElementById('timerReset');
  const themeToggle = document.getElementById('themeToggle');

  const formatTime = (seconds) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const updateDisplay = (value) => {
    if (display) display.textContent = formatTime(value);
  };

  let timer = 25 * 60;
  let intervalId = null;

  const setRunning = (running) => {
    if (!display) return;
    display.classList.toggle('timer-running', running);
    display.classList.toggle('timer-end', false);
  };

  const startTimer = () => {
    if (intervalId || !display) return;
    setRunning(true);
    intervalId = setInterval(() => {
      timer -= 1;
      if (timer <= 0) {
        clearInterval(intervalId);
        intervalId = null;
        timer = 0;
        display.classList.remove('timer-running');
        display.classList.add('timer-end');
      }
      updateDisplay(timer);
    }, 1000);
  };

  const pauseTimer = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
      setRunning(false);
    }
  };

  const resetTimer = () => {
    pauseTimer();
    timer = 25 * 60;
    updateDisplay(timer);
  };

  if (startButton) startButton.addEventListener('click', startTimer);
  if (pauseButton) pauseButton.addEventListener('click', pauseTimer);
  if (resetButton) resetButton.addEventListener('click', resetTimer);
  if (display) updateDisplay(timer);

  const applyTheme = (theme) => {
    document.body.classList.toggle('dark', theme === 'dark');
    if (themeToggle) {
      themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  };

  const storedTheme = localStorage.getItem('site-theme');
  const defaultTheme = storedTheme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(defaultTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = document.body.classList.contains('dark') ? 'light' : 'dark';
      localStorage.setItem('site-theme', nextTheme);
      applyTheme(nextTheme);
    });
  }
});
