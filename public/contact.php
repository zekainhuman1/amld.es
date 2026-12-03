<?php
// Вимкнути вивід помилок у продакшені, але залишити системне логування
error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('log_errors', '1');

header('Content-Type: application/json; charset=UTF-8');

// Cloudflare Turnstile секретний ключ (підставляється через CI/CD)
$turnstileSecret = '{{TURNSTILE_SECRET}}';

/**
 * Безпечне обрізання рядка з підтримкою UTF-8.
 */
function truncateString(string $value, int $maxLength): string
{
    return function_exists('mb_substr')
        ? mb_substr($value, 0, $maxLength, 'UTF-8')
        : substr($value, 0, $maxLength);
}

/**
 * Перевірка на спробу ін'єкції переносів рядків або NUL-байта в однорядкові поля.
 */
function hasHeaderInjection(string $value): bool
{
    return (bool) preg_match('/[\r\n\0]/', $value);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    error_log('Contact form: invalid request method.');
    echo json_encode(['success' => false, 'error' => 'Invalid request method']);
    exit;
}

// 1. Перевірка наявності токена Turnstile
$token = is_string($_POST['cf-turnstile-response'] ?? null) ? trim($_POST['cf-turnstile-response']) : '';
if ($token === '') {
    http_response_code(400);
    error_log('Turnstile token is missing.');
    echo json_encode(['success' => false, 'error' => 'Verification failed. Please try again.']);
    exit;
}

// 2. Перевірка токена через Cloudflare API
$verifyUrl = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
$verifyData = http_build_query([
    'secret'   => $turnstileSecret,
    'response' => $token,
    'remoteip' => $_SERVER['REMOTE_ADDR'] ?? ''
]);

$verifyOptions = [
    'http' => [
        'method'  => 'POST',
        'header'  => "Content-Type: application/x-www-form-urlencoded\r\n",
        'content' => $verifyData,
        'timeout' => 5
    ]
];

$verifyContext = stream_context_create($verifyOptions);
$verifyResponse = @file_get_contents($verifyUrl, false, $verifyContext);
$verificationResult = is_string($verifyResponse) ? json_decode($verifyResponse, true) : null;

if (!is_array($verificationResult) || empty($verificationResult['success'])) {
    $errorCodes = is_array($verificationResult['error-codes'] ?? null)
        ? implode(',', $verificationResult['error-codes'])
        : 'request_failed';
    http_response_code(403);
    error_log('Turnstile verification failed: ' . $errorCodes);
    echo json_encode(['success' => false, 'error' => 'Bot verification failed.']);
    exit;
}

// 3. Отримання та перевірка даних з форми
$rawName    = is_string($_POST['name'] ?? null) ? $_POST['name'] : '';
$rawEmail   = is_string($_POST['email'] ?? null) ? $_POST['email'] : '';
$rawPhone   = is_string($_POST['phone'] ?? null) ? $_POST['phone'] : '';
$rawMessage = is_string($_POST['message'] ?? null) ? $_POST['message'] : '';

// Honeypot перевірка
if (!empty($_POST['website'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Spam detected.']);
    exit;
}

// Захист від Header / CRLF Injection в однорядкових полях
if (hasHeaderInjection($rawName) || hasHeaderInjection($rawEmail) || hasHeaderInjection($rawPhone)) {
    http_response_code(400);
    error_log('Contact form blocked: header injection characters detected.');
    echo json_encode(['success' => false, 'error' => 'Invalid input.']);
    exit;
}

$name        = truncateString(trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $rawName)), 150);
$email       = truncateString(trim((string) preg_replace('/[\x00-\x1F\x7F]+/', '', $rawEmail)), 254);
$phone       = truncateString(trim((string) preg_replace('/[\x00-\x1F\x7F]+/', ' ', $rawPhone)), 50);
$messageText = truncateString(trim(str_replace(["\0", "\r\n", "\r"], ['', "\n", "\n"], $rawMessage)), 4000);

// Обов'язково: ім'я та (email або телефон)
if ($name === '' || ($email === '' && $phone === '')) {
    http_response_code(400);
    error_log(sprintf(
        'Contact form validation failed: name_empty=%d, email_empty=%d, phone_empty=%d',
        $name === '' ? 1 : 0,
        $email === '' ? 1 : 0,
        $phone === '' ? 1 : 0
    ));
    echo json_encode(['success' => false, 'error' => 'Missing required fields']);
    exit;
}

// Якщо email вказаний — він має бути валідним
if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    http_response_code(400);
    error_log('Contact form validation failed: invalid email format.');
    echo json_encode(['success' => false, 'error' => 'Invalid email address.']);
    exit;
}

// 4. Надсилання email
$to      = 'info@amld.es';
$subject = 'New Contact Form Submission';
$message = "Name: {$name}\nEmail: {$email}\nPhone: {$phone}\nMessage:\n{$messageText}";

$headers = [
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'From'         => 'noreply@amld.es',
];

if ($email !== '') {
    $headers['Reply-To'] = $email;
}

if (mail($to, $subject, $message, $headers)) {
    echo json_encode(['success' => true]);
} else {
    http_response_code(500);
    error_log('Contact form error: PHP mail() delivery failed.');
    echo json_encode(['success' => false, 'error' => 'Mail function failed']);
}
