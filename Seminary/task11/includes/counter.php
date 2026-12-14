<?php

$counterFile = __DIR__ . '/../data/visits.txt';

$dataDir = dirname($counterFile);
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0777, true);
}

if (!file_exists($counterFile)) {
    file_put_contents($counterFile, '0');
}

$visits = (int) file_get_contents($counterFile);

$visits++;

file_put_contents($counterFile, $visits);
