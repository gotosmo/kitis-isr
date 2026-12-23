/* Шаг 06 · регистрация и вход. Контракт и правила — в README.md.
 * Помощники готовы, обработчики подключены — твоя работа: маска, валидация, хранилище. */

var USERS_KEY = 'kitis-de:users';
var SESSION_KEY = 'kitis-de:session';

/* --- готовые помощники --- */
function showError(name, msg) {
	var el = document.querySelector('[data-error-for="' + name + '"]');
	if (el) el.textContent = msg;
}
function clearErrors(form) {
	form.querySelectorAll('[data-error-for]').forEach(function (el) { el.textContent = ''; });
}
function getUsers() {
	try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch (e) { return []; }
}
function saveUsers(list) {
	localStorage.setItem(USERS_KEY, JSON.stringify(list));
}

/* TODO 1 · маска телефона (input):
 * оставь только цифры (value.replace(/\D/g, '')), ведущие 7/8 отбрось,
 * собери '+7(' + первые3 + ')-' + следующие3 + '-' + следующие2 + '-' + последние2
 * по мере ввода (недостающие куски просто не добавляй). */
document.getElementById('phone').addEventListener('input', function () {
	let number = this.value.replace(/\D/g, '');

	if ((number[0] == "7" || number[0] == "8") && number.length > 11) {
		number = number.slice(1);
	}

	number = number.slice(0, 10);

	let str = `+7(${number.slice(0, 3)})`;
	if (number.length > 3) {
		str += `-${number.slice(3, 6)}`;
	}
	if (number.length > 6) {
		str += `-${number.slice(6, 8)}`;
	}
	if (number.length > 8) {
		str += `-${number.slice(8, 10)}`;
	}

	this.value = str;
});

/* TODO 2 · регистрация:
 * - проверь ФИО (кириллица, 2–3 слова), телефон (полная маска), email, пароль (≥8, буквы+цифры),
 *   совпадение паролей; каждую ошибку — showError('имяполя', 'понятный текст');
 * - проверь, что email не занят (getUsers);
 * - если ошибок нет: добавь {fio, phone, email, password} в getUsers → saveUsers,
 *   покажи #reg-success («Готово! Теперь войди»), очисти форму.
 * Учебный прототип: пароль открыто. На шаге 9 узнаем, почему на сервере так нельзя. */

var FIO_RE = /^[А-ЯЁа-яё-]+ [А-ЯЁа-яё-]+( [А-ЯЁа-яё-]+)?$/;
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PASS_RE = /^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\d).{8,}$/;
var PHONE_RE = /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/;

document.getElementById('reg-form').addEventListener('submit', function (e) {
	e.preventDefault();
	clearErrors(this);
	document.getElementById('reg-success').textContent = '';

	let fio = document.getElementById('fio').value;
	let phone = document.getElementById('phone').value;
	let email = document.getElementById('email').value;
	let password = document.getElementById('password').value;
	let password2 = document.getElementById('password2').value;

	let error = false;

	// console.log(`${fio} ${phone} ${email} ${password} ${password2}`);

	if (!FIO_RE.test(fio)) {
		showError('fio', "Только русские буквы");
		error = true;
	}

	if (!PHONE_RE.test(phone)) {
		showError('phone', "Проверьте номер телефона");
		error = true;
	}

	if (!EMAIL_RE.test(email)) {
		showError('email', "Проверьте правильность email");
		error = true;
	}

	if (!PASS_RE.test(password)) {
		showError('password', "Пароль больше 8 символов. Состоит из латиницы и цифр.");
		error = true;
	}

	if (password != password2) {
		showError('password2', "Пароли должны совпадать");
		error = true;
	}

	// console.log(error);

	if (!error) {
		let users = getUsers();
		let user = users.some((u) => 
			u.email.toLowerCase() == email.toLowerCase()

		);
		if (user) {
			showError('email', 'Почта занята');
			error = true;
		}
	}

	if (error) return;

	let users = getUsers();
	users.push({ fio, phone, email, password });
	saveUsers(users);

	document.getElementById('reg-success').textContent = 'Готово! Теперь войди';
	clearErrors(this);
	this.reset();
});

/* TODO 3 · вход:
 * - очисти #login-error;
 * - найди пользователя по email (getUsers), сверь пароль;
 * - неудача (нет email ИЛИ не тот пароль) → #login-error = 'Неверный e-mail или пароль' (одинаковая!);
 * - успех → localStorage[SESSION_KEY] = JSON.stringify({email: …}), сообщение об успехе. */
document.getElementById('login-form').addEventListener('submit', function (e) {
	e.preventDefault();
	document.getElementById('login-error').textContent = '';

	let email = document.getElementById('login-email').value.toLowerCase();
	let password = document.getElementById('login-password').value;

	let users = getUsers();
	let isUser = users.find((u) => {
		return u.email.toLowerCase() == email && u.password == password;
	});
	console.log(users);

	if (!isUser) {
		document.getElementById('login-error').textContent = "Неверный e-mail или пароль";
		return;
	}

	localStorage.setItem(SESSION_KEY, JSON.stringify({ email: isUser.email }));
	console.log(users);

	document.getElementById('login-error').textContent = ''; 
	clearErrors(this);
});