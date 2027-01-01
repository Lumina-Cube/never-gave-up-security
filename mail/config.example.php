<?php
/* Copy this file to config.php and fill in the mailbox password. config.php stays out of Git. */
return [
    'host'      => 'mail.nevergaveupsecurity.co.za',
    'port'      => 465,
    'secure'    => 'ssl',   // 'ssl' with port 465, 'tls' with port 587
    'username'  => 'website@nevergaveupsecurity.co.za',
    'password'  => '',      // the password of the website@ mailbox
    'from_name' => 'Never Gave Up Security website',
    'to'        => 'info@nevergaveupsecurity.co.za',   // where enquiries arrive
];
