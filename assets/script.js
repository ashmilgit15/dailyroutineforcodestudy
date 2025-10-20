(function () {
	const byId = (id) => document.getElementById(id);
	const root = document.body;
	const brandName = byId('brandName');
	const yearEl = byId('year');
	const startBtn = byId('startQuestions');
	const qSection = byId('questions');
	const qForm = byId('qForm');
	const prevBtn = byId('prevStep');
	const nextBtn = byId('nextStep');
	const toggleTheme = byId('toggleTheme');
    const navToggle = byId('navToggle');
    const primaryNav = byId('primaryNav');

	// Phases + Checklist elements
	const phaseStart = byId('phaseStart');
	const phaseOverride = byId('phaseOverride');
	const weekNumber = byId('weekNumber');
	const phaseLabel = byId('phaseLabel');
	const todayChecklist = byId('todayChecklist');
	const phaseOverview = byId('phaseOverview');
	const coachLine = byId('coachLine');

	const steps = Array.from(qForm ? qForm.querySelectorAll('.q-step') : []);
	let currentStep = 0;

	function setTheme(theme) {
		if (!theme) return;
		if (theme === 'light') root.classList.add('light');
		else root.classList.remove('light');
		localStorage.setItem('theme', theme);
	}

	function initTheme() {
		const saved = localStorage.getItem('theme');
		if (saved) return setTheme(saved);
		// Default to dark per user preference
		setTheme('dark');
	}

	function showStep(index) {
		steps.forEach((el, i) => {
			el.hidden = i !== index;
		});
		prevBtn.disabled = index === 0;
		nextBtn.textContent = index === steps.length - 1 ? 'Finish' : 'Next';
	}

	function saveProfile(values) {
		const profile = { ...getProfile(), ...values };
		localStorage.setItem('profile', JSON.stringify(profile));
		updateUIFromProfile(profile);
	}

	function getProfile() {
		try { return JSON.parse(localStorage.getItem('profile') || '{}'); } catch { return {}; }
	}

	function updateUIFromProfile(profile) {
		if (profile.name && brandName) brandName.textContent = profile.name;
	}

	function handleSubmit(e) {
		e.preventDefault();
		const stepEl = steps[currentStep];
		if (!stepEl) return;
		const inputs = stepEl.querySelectorAll('input, select');
		const values = {};
		for (const input of inputs) {
			if (input.required && !input.value) { input.focus(); return; }
			values[input.name] = input.value;
		}
		saveProfile(values);
		if (currentStep < steps.length - 1) {
			currentStep += 1; showStep(currentStep);
		} else {
			qSection.hidden = true;
			window.location.hash = '#roadmap';
		}
	}

	function handlePrev() {
		if (currentStep === 0) return;
		currentStep -= 1; showStep(currentStep);
	}

	function boot() {
		if (yearEl) yearEl.textContent = new Date().getFullYear();
		initTheme();
		updateUIFromProfile(getProfile());
		if (startBtn && qSection) {
			startBtn.addEventListener('click', () => { qSection.hidden = false; window.location.hash = '#questions'; });
		}
		if (qForm) {
			qForm.addEventListener('submit', handleSubmit);
		}
		if (prevBtn) prevBtn.addEventListener('click', handlePrev);
		if (toggleTheme) toggleTheme.addEventListener('click', () => {
			const isLight = root.classList.contains('light');
			setTheme(isLight ? 'dark' : 'light');
		});
		if (navToggle && primaryNav) {
			navToggle.addEventListener('click', () => {
				const open = primaryNav.classList.toggle('open');
				navToggle.setAttribute('aria-expanded', String(open));
			});
			primaryNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
				primaryNav.classList.remove('open');
				navToggle.setAttribute('aria-expanded', 'false');
			}));
		}
		// Initial step render
		if (steps.length) showStep(currentStep);

		initPhases();
	}

	// ---------------------- Phases + Checklist ----------------------
	const PHASES = {
		1: {
			label: 'Phase 1: Python Mastery (Weeks 1–8)',
			weeks: [1,2,3,4,5,6,7,8],
			weekdays: [
				'Basics: variables, types, loops, functions, conditionals (25m Pomodoro)',
				'Mini-practice: calculator / number games / text games (25m)',
			],
			saturday: [
				'Advanced Python: lists, dicts, sets, tuples',
				'Functions & OOP basics',
				'NumPy & Pandas basics',
				'Mini-project: data processing (scores or simple dataset)'
			],
			tips: [
				'Code along with tutorials only when stuck',
				'Push all code to GitHub – build your portfolio'
			]
		},
		2: {
			label: 'Phase 2: AI Basics (Weeks 9–16)',
			weeks: [9,10,11,12,13,14,15,16],
			weekdays: [
				'Learn ML concepts: supervised vs unsupervised; train/test split',
				'Implement a simple model (e.g., Linear Regression or Decision Tree)'
			],
			saturday: [
				'Build a small AI project: Spam classifier',
				'Predict student scores project',
				'Document approach, results, and lessons learned'
			],
			tips: [
				'Keep projects small but complete',
				'Watch tutorials only when stuck'
			]
		},
		3: {
			label: 'Phase 3: Deep Learning & Advanced AI (Weeks 17–32)',
			weeks: [17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32],
			weekdays: [
				'Learn TensorFlow or PyTorch basics',
				'Study neural networks: concepts first, then code'
			],
			saturday: [
				'Project: Image classifier (cats vs dogs)',
				'Project: Chatbot',
				'Project: Recommendation system',
				'Explore Kaggle datasets or mini competitions'
			],
			tips: [
				'Learn by building; don’t over-focus on theory',
				'Document and iterate on each project'
			]
		},
		4: {
			label: 'Phase 4: Portfolio & Personal Brand (Weeks 33–52)',
			weeks: [33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52],
			weekdays: [
				'Polish and refactor existing projects',
				'Improve portfolio site or GitHub README'
			],
			saturday: [
				'Build showcase project: stock predictor (simulation)',
				'Build showcase project: personal chatbot assistant',
				'Build a fun AI tool (e.g., meme generator) ',
				'Share progress on LinkedIn / communities'
			],
			tips: [
				'Consistency over perfection – post small updates',
				'Keep learning new libraries/tools while building'
			]
		}
	};

	function getWeekNumber(startDate) {
		if (!startDate) return null;
		const start = new Date(startDate);
		const now = new Date();
		const ms = now.setHours(0,0,0,0) - start.setHours(0,0,0,0);
		if (ms < 0) return 1;
		return Math.floor(ms / (7 * 24 * 60 * 60 * 1000)) + 1;
	}

	function phaseForWeek(week) {
		if (!week) return 1;
		if (week <= 8) return 1;
		if (week <= 16) return 2;
		if (week <= 32) return 3;
		return 4;
	}

	function renderPhaseOverview(phaseId) {
		if (!phaseOverview) return;
		const phase = PHASES[phaseId];
		if (!phase) return;
		phaseOverview.innerHTML = '';
		const wrap = document.createElement('div');
		wrap.className = 'phase-overview';
		const weekdays = document.createElement('div');
		weekdays.className = 'cardish';
		weekdays.innerHTML = `<div class="pill"><span class="dot"></span>Weekdays (1 hr/day)</div><ul>${phase.weekdays.map(i => `<li>${i}</li>`).join('')}</ul>`;
		const saturday = document.createElement('div');
		saturday.className = 'cardish';
		saturday.innerHTML = `<div class="pill"><span class="dot"></span>Saturday (4 hrs)</div><ul>${phase.saturday.map(i => `<li>${i}</li>`).join('')}</ul>`;
		const tips = document.createElement('div');
		tips.className = 'cardish';
		tips.innerHTML = `<div class="pill"><span class="dot"></span>Tips</div><ul>${phase.tips.map(i => `<li>${i}</li>`).join('')}</ul>`;
		wrap.append(weekdays, saturday, tips);
		phaseOverview.appendChild(wrap);
	}

	function tasksForToday(phaseId) {
		const today = new Date();
		const isSaturday = today.getDay() === 6; // 0 Sun ... 6 Sat
		const base = PHASES[phaseId] || PHASES[1];
		const list = isSaturday ? base.saturday : base.weekdays;
		const extras = [
			'Gym: cardio + strength (45–60m)',
			'Pomodoro: 25/5 focus block',
			'Reward: 20–30m gaming after coding'
		];
		return [...list, ...extras];
	}

	function renderChecklist(phaseId) {
		if (!todayChecklist) return;
		todayChecklist.innerHTML = '';
		const key = `checklist:${new Date().toDateString()}`;
		const saved = JSON.parse(localStorage.getItem(key) || '[]');
		const items = tasksForToday(phaseId);
		items.forEach((txt, idx) => {
			const li = document.createElement('li');
			const cb = document.createElement('input');
			cb.type = 'checkbox';
			cb.checked = !!saved[idx];
			cb.addEventListener('change', () => {
				const state = Array.from(todayChecklist.querySelectorAll('input[type="checkbox"]')).map(n => n.checked);
				localStorage.setItem(key, JSON.stringify(state));
				updateDoneState();
			});
			const text = document.createElement('div');
			text.textContent = txt;
			const badge = document.createElement('div');
			badge.className = 'pill';
			badge.innerHTML = '<span class="dot"></span>Today';
			li.append(cb, text, badge);
			todayChecklist.appendChild(li);
		});
		updateDoneState();
	}

	// ---------------------- Streak ----------------------
	function getStreak() {
		try { return JSON.parse(localStorage.getItem('streak') || '{"count":0,"last":""}'); } catch { return { count: 0, last: '' }; }
	}

	function setStreak(data) {
		localStorage.setItem('streak', JSON.stringify(data));
		const el = byId('streakCount');
		if (el) el.textContent = String(data.count);
	}

	function isToday(dateStr) {
		return new Date(dateStr).toDateString() === new Date().toDateString();
	}

	function updateDoneState() {
		const status = byId('todayStatus');
		const doneBtn = byId('doneToday');
		if (!todayChecklist || !status || !doneBtn) return;
		const cbs = todayChecklist.querySelectorAll('input[type="checkbox"]');
		const allDone = Array.from(cbs).every(cb => cb.checked);
		status.textContent = allDone ? 'All tasks completed. Mark day done to count streak.' : '';
		doneBtn.disabled = !allDone;
	}

	function markDayDone() {
		const streak = getStreak();
		const today = new Date().toDateString();
		if (streak.last === today) return; // already counted
		const yesterday = new Date(Date.now() - 24*60*60*1000).toDateString();
		const isConsecutive = streak.last === yesterday;
		const next = { count: isConsecutive ? (streak.count + 1) : 1, last: today };
		setStreak(next);
		const status = byId('todayStatus');
		if (status) status.textContent = `Nice. Streak is now ${next.count} days.`;

		celebrate();
	}

	function celebrate() {
		// Respect reduced motion
		const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!reduce && navigator.vibrate) navigator.vibrate(30);
		if (reduce) return;
		spawnConfetti();
	}

	function spawnConfetti() {
		let container = document.querySelector('.confetti-container');
		if (!container) {
			container = document.createElement('div');
			container.className = 'confetti-container';
			document.body.appendChild(container);
		}
		const colors = ['#7c5cff', '#22d3ee', '#10b981', '#f59e0b', '#ef4444'];
		const count = 24;
		const lifetime = 1200;
		for (let i = 0; i < count; i++) {
			const piece = document.createElement('div');
			piece.className = 'confetti';
			piece.style.left = Math.random() * 100 + 'vw';
			piece.style.top = '-10px';
			piece.style.background = colors[i % colors.length];
			const rot = (Math.random() * 360) + 'deg';
			const x = (Math.random() * 2 - 1) * 80; // -80 to 80 vw drift
			const y = 110 + Math.random() * 20; // fall beyond bottom
			const dur = lifetime + Math.random() * 400;
			piece.animate([
				{ transform: `translate(0, 0) rotate(0deg)` , opacity: 1 },
				{ transform: `translate(${x}vw, ${y}vh) rotate(${rot})`, opacity: 0.9 }
			], { duration: dur, easing: 'cubic-bezier(.2,.6,.2,1)', fill: 'forwards' });
			container.appendChild(piece);
			setTimeout(() => piece.remove(), dur + 50);
		}
		// Clean container later
		setTimeout(() => { if (container.childElementCount === 0) container.remove(); }, 2500);
	}

	function updatePhaseUI() {
		const profile = getProfile();
		const start = profile.phaseStart || phaseStart?.value;
		const week = getWeekNumber(start);
		const override = profile.phaseOverride || phaseOverride?.value;
		const phaseId = override ? Number(override) : phaseForWeek(week);
		if (weekNumber) weekNumber.textContent = week ? String(week) : '—';
		if (phaseLabel) phaseLabel.textContent = PHASES[phaseId]?.label || '—';
		renderPhaseOverview(phaseId);
		renderChecklist(phaseId);
	}

	function initPhases() {
		if (!phaseStart || !phaseOverride) return;
		const profile = getProfile();
		if (profile.phaseStart) phaseStart.value = profile.phaseStart;
		if (profile.phaseOverride) phaseOverride.value = profile.phaseOverride;
		updatePhaseUI();
		phaseStart.addEventListener('change', (e) => {
			saveProfile({ phaseStart: e.target.value });
			updatePhaseUI();
		});
		phaseOverride.addEventListener('change', (e) => {
			saveProfile({ phaseOverride: e.target.value });
			updatePhaseUI();
		});
		if (!profile.phaseStart) {
			// Default start to today if not set
			const today = new Date();
			const yyyy = today.getFullYear();
			const mm = String(today.getMonth() + 1).padStart(2, '0');
			const dd = String(today.getDate()).padStart(2, '0');
			const val = `${yyyy}-${mm}-${dd}`;
			phaseStart.value = val;
			saveProfile({ phaseStart: val });
		}

		const doneBtn = byId('doneToday');
		if (doneBtn) doneBtn.addEventListener('click', markDayDone);
		// Initialize streak display
		setStreak(getStreak());
	}

	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
	else boot();
})();


