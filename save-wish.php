<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
$wish = isset($data['wish']) ? trim((string) $data['wish']) : '';

if ($wish === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Empty wish']);
    exit;
}

if (function_exists('mb_substr')) {
    $wish = mb_substr($wish, 0, 140, 'UTF-8');
} else {
    $wish = substr($wish, 0, 140);
}

$payload = json_encode(['wish' => $wish], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n";
$written = @file_put_contents(__DIR__ . '/wish.json', $payload, LOCK_EX);

if ($written === false) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Cannot write wish.json']);
    exit;
}

echo json_encode(['ok' => true, 'wish' => $wish]);
