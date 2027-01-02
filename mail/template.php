<?php
/* The enquiry email. Tables and inline styles, because that is what email apps understand. */

/** South African numbers as WhatsApp needs them (27821234567), or '' when the number is not recognised. */
function whatsapp_number(string $phone): string
{
    $digits = preg_replace('/\D/', '', $phone);
    if (preg_match('/^0\d{9}$/', $digits)) {
        return '27' . substr($digits, 1);
    }
    return preg_match('/^27\d{9}$/', $digits) ? $digits : '';
}

function enquiry_text(array $e, string $when): string
{
    $lines = ['NEW WEBSITE ENQUIRY', ''];
    foreach (['service' => 'Service', 'name' => 'Name', 'phone' => 'Phone', 'email' => 'Email', 'area' => 'Area'] as $key => $label) {
        if ($e[$key] !== '') {
            $lines[] = "$label: {$e[$key]}";
        }
    }
    if ($e['notes'] !== '') {
        array_push($lines, '', 'Message:', $e['notes']);
    }
    array_push($lines, '', "Sent from nevergaveupsecurity.co.za on $when");
    return implode("\n", $lines);
}

function enquiry_html(array $e, string $when): string
{
    $h = fn (string $text): string => htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
    $sans = "font-family:'Hanken Grotesk','Segoe UI',Helvetica,Arial,sans-serif;";
    $display = "font-family:'Barlow Semi Condensed','Arial Narrow','Helvetica Neue',Arial,sans-serif;";

    $tel = preg_replace('/[^\d+]/', '', $e['phone']);
    $whatsapp = whatsapp_number($e['phone']);
    $title = $e['service'] !== '' ? $e['service'] : 'Website enquiry';
    $first = strtok($e['name'], ' ');

    $button = fn (string $href, string $label, string $fill, string $line, string $ink): string =>
        '<td class="btn" style="padding:0 10px 10px 0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>'
        . '<td align="center" bgcolor="' . $fill . '" style="background:' . $fill . ';border:2px solid ' . $line . ';">'
        . '<a href="' . $h($href) . '" style="display:block;padding:14px 20px;' . $sans . 'font-size:16px;line-height:20px;font-weight:600;color:' . $ink . ';text-decoration:none;white-space:nowrap;">' . $h($label) . '</a>'
        . '</td></tr></table></td>';

    $buttons = $button("tel:$tel", "Call {$e['phone']}", '#c52b29', '#c52b29', '#ffffff');
    if ($whatsapp !== '') {
        $hello = rawurlencode("Hello $first, this is Never Gave Up Security. Thank you for your enquiry.");
        $buttons .= $button("https://wa.me/$whatsapp?text=$hello", 'WhatsApp', '#141619', '#141619', '#ffffff');
    }
    if ($e['email'] !== '') {
        $buttons .= $button('mailto:' . $e['email'] . '?subject=' . rawurlencode('Your enquiry to Never Gave Up Security'), 'Email', '#ffffff', '#141619', '#141619');
    }

    $rows = '';
    foreach (['name' => 'Name', 'phone' => 'Phone', 'email' => 'Email', 'area' => 'Area'] as $key => $label) {
        if ($e[$key] === '') {
            continue;
        }
        $value = $h($e[$key]);
        $href = ['phone' => "tel:$tel", 'email' => "mailto:{$e['email']}"][$key] ?? '';
        if ($href !== '') {
            $value = '<a href="' . $h($href) . '" style="color:#141619;text-decoration:underline;">' . $value . '</a>';
        }
        $rows .= '<tr>'
            . '<td width="96" valign="top" style="padding:14px 12px 14px 0;border-top:1px solid #d3d4ce;' . $sans . 'font-size:16px;line-height:24px;color:#5b5f5a;">' . $label . '</td>'
            . '<td valign="top" style="padding:14px 0;border-top:1px solid #d3d4ce;' . $sans . 'font-size:16px;line-height:24px;font-weight:600;color:#141619;word-break:break-word;">' . $value . '</td>'
            . '</tr>';
    }

    $notes = $e['notes'] === '' ? '' :
        '<tr><td class="pad" style="padding:0 40px 36px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>'
        . '<td bgcolor="#f0f0ec" style="background:#f0f0ec;padding:22px 24px;">'
        . '<p style="margin:0 0 6px;' . $display . 'font-size:20px;line-height:26px;font-weight:700;color:#141619;">Message</p>'
        . '<p style="margin:0;' . $sans . 'font-size:16px;line-height:26px;color:#141619;word-break:break-word;">' . nl2br($h($e['notes'])) . '</p>'
        . '</td></tr></table></td></tr>';

    $reply = $e['email'] === '' ? "$first did not leave an email address, so please call or use WhatsApp."
        : "Press Reply and your answer goes straight to $first.";
    $preview = trim("{$e['name']}, {$e['phone']}" . ($e['area'] !== '' ? ", {$e['area']}" : '') . '. ' . mb_substr($e['notes'], 0, 90));

    return <<<HTML
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>{$h($title)}</title>
<style>
  @media only screen and (max-width:600px) {
    .outer { padding:0 !important; }
    .pad { padding-left:22px !important; padding-right:22px !important; }
    .title { font-size:36px !important; line-height:36px !important; }
    .btns { width:100% !important; }
    .btn { display:block !important; width:100% !important; padding-right:0 !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#e4e5e0;">
<div style="display:none;max-height:0;overflow:hidden;">{$h($preview)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#e4e5e0" style="background:#e4e5e0;">
<tr><td class="outer" align="center" style="padding:32px 12px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="width:100%;max-width:600px;background:#ffffff;" bgcolor="#ffffff">
  <tr><td class="pad" bgcolor="#0a0d14" style="background:#0a0d14;padding:26px 40px;"><img src="cid:logo" width="230" height="50" alt="Never Gave Up Security" style="display:block;border:0;color:#ffffff;{$sans}font-size:18px;"></td></tr>
  <tr><td bgcolor="#c52b29" height="6" style="background:#c52b29;height:6px;line-height:6px;font-size:0;">&nbsp;</td></tr>
  <tr><td class="pad" style="padding:38px 40px 26px;">
    <p style="margin:0 0 8px;{$display}font-size:20px;line-height:26px;font-weight:600;color:#141619;">New website enquiry</p>
    <h1 class="title" style="margin:0;{$display}font-size:46px;line-height:46px;font-weight:700;color:#141619;text-transform:uppercase;">{$h($title)}</h1>
  </td></tr>
  <tr><td class="pad" style="padding:0 40px 22px;"><table class="btns" role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>{$buttons}</tr></table></td></tr>
  <tr><td class="pad" style="padding:0 40px 28px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-bottom:1px solid #d3d4ce;">{$rows}</table></td></tr>
  {$notes}
  <tr><td class="pad" bgcolor="#0a0d14" style="background:#0a0d14;padding:24px 40px;">
    <p style="margin:0;{$sans}font-size:16px;line-height:24px;color:#ffffff;">{$h($reply)}</p>
    <p style="margin:8px 0 0;{$sans}font-size:14px;line-height:22px;color:#b9bdc2;">Sent from the enquiry form on nevergaveupsecurity.co.za<br>{$h($when)}</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>
HTML;
}
