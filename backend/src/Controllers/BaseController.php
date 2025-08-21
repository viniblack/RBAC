<?php

namespace App\Controllers;

use App\Helpers\ResponseHelper;
use Psr\Http\Message\ResponseInterface as Response;

class BaseController
{
    /**
     * Retorna resposta JSON padrão.
     * @param Response $response
     * @param int $status
     * @param bool $success
     * @param string $message
     * @param mixed $data
     * @param array|null $pagination
     */
    protected function json(Response $response, int $status, bool $success, string $message = '', $data = null, ?array $pagination = null): Response
    {
        $payload = [
            'success' => $success,
            'message' => $message,
            'pagination' => $pagination ?? null,
            'data' => $data ?? []
        ];

        if ($pagination !== null) {
            $payload['pagination'] = $pagination;
        }

        $response->getBody()->write(json_encode($payload));
        return $response
            ->withStatus($status)
            ->withHeader('Content-Type', 'application/json');
    }

    protected function sanitize(array $data, array $fields): array
    {
        $cleaned = [];
        foreach ($fields as $field) {
            $cleaned[$field] = trim($data[$field] ?? '');
        }
        return $cleaned;
    }

    protected function validateRequired(array $data,  array $requiredFields): ?string
    {
        foreach ($requiredFields as $field) {
            if (empty($data[$field])) {
                return "O campo '{$field}' é obrigatório.";
            }
        }

        return null;
    }
}
