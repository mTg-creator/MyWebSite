<?php
require_once 'config.php';

// Безопасный вывод текста из базы в HTML.
function h($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    $id = (int)($_POST['id'] ?? 0);

    if ($action === 'add') {
        $title = trim($_POST['title'] ?? '');
        $author = trim($_POST['author'] ?? '');

        if ($title === '' || $author === '') {
            $error = 'Введи название книги и автора.';
        } else {
            // status и taken_by база заполнит значениями по умолчанию.
            $stmt = $pdo->prepare(
                'INSERT INTO books (title, author) VALUES (?, ?)'
            );
            $stmt->execute([$title, $author]);
        }
    }

    if ($action === 'issue') {
        $reader = trim($_POST['taken_by'] ?? '');

        if ($reader === '') {
            $error = 'Введи имя того, кому выдаёшь книгу.';
        } else {
            $stmt = $pdo->prepare(
                "UPDATE books
                 SET status = 'Выдана', taken_by = ?
                 WHERE id = ? AND status = 'Свободна'"
            );
            $stmt->execute([$reader, $id]);
        }
    }

    if ($action === 'return') {
        $stmt = $pdo->prepare(
            "UPDATE books
             SET status = 'Свободна', taken_by = NULL
             WHERE id = ?"
        );
        $stmt->execute([$id]);
    }

    // После успешной операции открываем список заново.
    // Тогда обновление страницы не добавит ту же книгу ещё раз.
    if ($error === '') {
        header('Location: index.php');
        exit;
    }
}

$books = $pdo->query(
    'SELECT id, title, author, status, taken_by FROM books ORDER BY id'
)->fetchAll();
?>
<!doctype html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Библиотека</title>
    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
</head>
<body class="bg-light">
<main class="container py-4">
    <h1 class="mb-4">📚 Библиотека</h1>

    <?php if ($error !== ''): ?>
        <div class="alert alert-danger"><?= h($error) ?></div>
    <?php endif; ?>

    <!-- Верхняя форма: добавление новой книги -->
    <form method="post" class="bg-white border rounded p-3 mb-4">
        <input type="hidden" name="action" value="add">

        <div class="row g-2">
            <div class="col-md-5">
                <input class="form-control" name="title"
                       placeholder="Название" aria-label="Название"
                       maxlength="255" required>
            </div>
            <div class="col-md-5">
                <input class="form-control" name="author"
                       placeholder="Автор" aria-label="Автор"
                       maxlength="255" required>
            </div>
            <div class="col-md-2">
                <button class="btn btn-primary w-100">Добавить</button>
            </div>
        </div>
    </form>

    <!-- Список книг из базы -->
    <div class="table-responsive">
        <table class="table table-striped align-middle">
            <thead class="table-dark">
                <tr>
                    <th>Название</th>
                    <th>Автор</th>
                    <th>Статус</th>
                    <th>Действие</th>
                </tr>
            </thead>
            <tbody>
            <?php if (!$books): ?>
                <tr><td colspan="4">В библиотеке пока нет книг.</td></tr>
            <?php endif; ?>

            <?php foreach ($books as $book): ?>
                <tr>
                    <td><?= h($book['title']) ?></td>
                    <td><?= h($book['author']) ?></td>
                    <td>
                        <?php if ($book['status'] === 'Свободна'): ?>
                            <span class="badge bg-success">Свободна</span>
                        <?php else: ?>
                            <span class="badge bg-danger">
                                Выдана: <?= h($book['taken_by']) ?>
                            </span>
                        <?php endif; ?>
                    </td>
                    <td>
                        <form method="post" class="d-flex gap-2">
                            <input type="hidden" name="id"
                                   value="<?= (int)$book['id'] ?>">

                            <?php if ($book['status'] === 'Свободна'): ?>
                                <input class="form-control form-control-sm"
                                       name="taken_by" placeholder="Кто взял"
                                       aria-label="Кто взял"
                                       maxlength="150" required>
                                <button class="btn btn-outline-primary btn-sm"
                                        name="action" value="issue">
                                    Выдать
                                </button>
                            <?php else: ?>
                                <button class="btn btn-outline-success btn-sm"
                                        name="action" value="return">
                                    Вернуть
                                </button>
                            <?php endif; ?>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</main>
</body>
</html>
