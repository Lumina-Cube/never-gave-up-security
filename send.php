<?php
/* Receives the enquiry form and emails it to the business. Settings are in mail/config.php, the design in mail/template.php. */
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

ini_set('display_errors', '0');
date_default_timezone_set('Africa/Johannesburg');

const SERVICES = ['Residential Security', 'Commercial Security', 'Access & Patrol Guarding', 'Event & Function Security', 'Bouncer Services', 'Escort Services'];

/** Answers the page's script with JSON, or shows a short page when the form was sent without scripts. */
function finish(int $code, string $message, array $errors = []): never
{
    http_response_code($code);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $code === 200, 'message' => $message, 'errors' => (object) $errors]);
        exit;
    }
    header('Content-Type: text/html; charset=utf-8');
    $text = htmlspecialchars(trim($message . ' ' . implode(' ', $errors)));
    $title = $code === 200 ? 'Enquiry sent' : 'Enquiry not sent';
    echo '<!DOCTYPE html><html lang="en-ZA"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">'
        . "<title>$title | Never Gave Up Security</title><link rel=\"stylesheet\" href=\"styles.css\"><link rel=\"stylesheet\" href=\"header.css\">"
        . "<body><main class=\"section wrap\"><h1>$title</h1><p style=\"margin:1.5rem 0\">$text</p><a class=\"button primary\" href=\"contact.html\">Back to the website</a></main></body></html>";
    exit;
}

// LANDLINE: const CALL_INSTEAD = 'Please call 011 776 9081 or send it on WhatsApp.';
const CALL_INSTEAD = 'Please call 064 531 5353 or send it on WhatsApp.';

/* EMAIL PAUSED: nothing is emailed while this is false. Set it to true here and in script.js, and put the buttons back in contact.html. */
const EMAIL_ON = false;

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: contact.html', true, 303);
    exit;
}
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && preg_replace('#^https?://#', '', $origin) !== ($_SERVER['HTTP_HOST'] ?? '')) {
    finish(403, 'Your enquiry was not sent. ' . CALL_INSTEAD);
}

if (!EMAIL_ON) {
    finish(503, 'Your enquiry was not sent. ' . CALL_INSTEAD);
}

/* Read and clean the fields. Only the message may have more than one line. */
$field = function (string $name, int $max): string {
    $value = $_POST[$name] ?? '';
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
        return '';
    }
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    $value = preg_replace($name === 'notes' ? '/[^\P{C}\n]+/u' : '/\p{C}+/u', ' ', $value);
    return mb_substr(trim($value), 0, $max);
};
$enquiry = [
    'service' => $field('service', 60),
    'name'    => $field('name', 80),
    'phone'   => $field('phone', 20),
    'email'   => $field('email', 120),
    'area'    => $field('area', 80),
    'notes'   => $field('notes', 600),
];

/* People never see this field. Programs that fill in every field do, so their messages stop here. */
if ($field('extra_details', 200) !== '') {
    finish(200, 'Enquiry sent.');
}

$errors = [];
if ($enquiry['name'] === '') {
    $errors['name'] = 'Please enter your name.';
}
if (!preg_match('/^\+?[\d\s()-]{9,20}$/', $enquiry['phone']) || strlen(preg_replace('/\D/', '', $enquiry['phone'])) < 9) {
    $errors['phone'] = 'Please enter a phone number we can call, such as 082 123 4567.';
}
if ($enquiry['email'] !== '' && !filter_var($enquiry['email'], FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please check your email address.';
}
if (!in_array($enquiry['service'], SERVICES, true)) {
    $enquiry['service'] = '';
}
if ($errors) {
    finish(422, 'Please check the form.', $errors);
}

/* At most five enquiries in ten minutes from one address. */
$log = @fopen(sys_get_temp_dir() . '/ngu-form-' . hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? '')), 'c+');
if ($log && flock($log, LOCK_EX)) {
    $times = array_filter(array_map('intval', explode(',', (string) stream_get_contents($log))), fn (int $time): bool => $time > time() - 600);
    if (count($times) >= 5) {
        // LANDLINE: finish(429, 'You have sent several enquiries already. Please wait a few minutes, or call 011 776 9081.');
        finish(429, 'You have sent several enquiries already. Please wait a few minutes, or call 064 531 5353.');
    }
    $times[] = time();
    ftruncate($log, 0);
    rewind($log);
    fwrite($log, implode(',', $times));
    fclose($log);
}

$settings = is_file(__DIR__ . '/mail/config.php') ? require __DIR__ . '/mail/config.php' : [];
if (empty($settings['password'])) {
    error_log('Enquiry form: the mailbox password is missing in mail/config.php');
    finish(503, 'Your enquiry was not sent. ' . CALL_INSTEAD);
}

require __DIR__ . '/mail/PHPMailer/Exception.php';
require __DIR__ . '/mail/PHPMailer/PHPMailer.php';
require __DIR__ . '/mail/PHPMailer/SMTP.php';
require __DIR__ . '/mail/template.php';

$when = date('l j F Y \a\t H:i');
$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host = $settings['host'];
    $mail->Port = $settings['port'];
    $mail->SMTPSecure = $settings['secure'];
    $mail->SMTPAuth = true;
    $mail->Username = $settings['username'];
    $mail->Password = $settings['password'];
    $mail->Timeout = 15;
    $mail->CharSet = PHPMailer::CHARSET_UTF8;
    $mail->XMailer = ' ';
    $mail->setFrom($settings['username'], $settings['from_name']);
    $mail->addAddress($settings['to']);
    if ($enquiry['email'] !== '') {
        $mail->addReplyTo($enquiry['email'], $enquiry['name']);
    }
    $mail->Subject = ($enquiry['service'] !== '' ? $enquiry['service'] : 'Website') . " enquiry from {$enquiry['name']}";
    $mail->addEmbeddedImage(__DIR__ . '/mail/logo.png', 'logo', 'logo.png');
    $mail->isHTML(true);
    $mail->Body = enquiry_html($enquiry, $when);
    $mail->AltBody = enquiry_text($enquiry, $when);
    $mail->send();
} catch (Throwable $error) {
    error_log('Enquiry form: ' . $error->getMessage());
    finish(502, 'Your enquiry was not sent. ' . CALL_INSTEAD);
}
finish(200, 'Thank you. We have your enquiry and will contact you on the number you gave.');
