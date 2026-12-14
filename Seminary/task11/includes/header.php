<?php

require_once __DIR__ . '/counter.php';

?>
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <title>Мой PHP-сайт</title>
    <link rel="stylesheet" href="assets/css/style.css">

</head>
<body>
<div class="container">
    <header class="site-header">
        <div class="site-title"><span class="icon">🌐</span> Мой первый PHP-сайт</div>

        <nav class="nav">
            <a href="index.php">Главная</a>
            <a href="about.php">О нас</a>
        </nav>
        <p class="counter">👁 Страница открыта <strong><?php echo $visits; ?></strong> раз</p>
    </header>

    <main>