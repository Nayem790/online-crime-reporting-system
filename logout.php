<?php

require_once __DIR__ . '/includes/auth.php';

logout_user();

session_start();
set_flash_message('success', 'You have been logged out successfully.');

redirect('login.php');