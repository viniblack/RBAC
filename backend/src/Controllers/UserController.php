<?php

namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Models\UserModel;

class UserController extends BaseController
{
    private $userModel;

    public function __construct(UserModel $userModel)
    {
        $this->userModel = $userModel;
    }

    public function listAll(Request $request, Response $response): Response
    {
        $params = $request->getQueryParams();

        $search = $params['search'] ?? null;
        $roleId = isset($params['roleId']) && is_numeric($params['roleId']) ? (int)$params['roleId'] : null;

        $page   = max(1, (int)($params['page'] ?? 1));
        $limit  = (int)($params['limit'] ?? 10);
        $offset = ($page - 1) * $limit;

        $orderBy   = $params['orderBy'] ?? null;
        $direction = $params['direction'] ?? null;

        $users = $this->userModel->searchUsers($search ?? '', $limit, $offset, $orderBy, $direction, $roleId);

        $totalUsers = $this->userModel->countAll($search, $roleId);
        $totalPages = ceil($totalUsers / $limit);

        $users = array_map(function ($user) {
            $user['status'] = $user['deleted_at'] === null;
            return $user;
        }, $users);

        $baseUrl = "http://localhost:9000/users?search=" . urlencode($search ?? '') .
            "&orderBy=" . ($orderBy ?? '') .
            "&direction=" . ($direction ?? '') .
            ($roleId !== null ? "&roleId=$roleId" : '');

        $prevPageUrl = $page > 1 ? $baseUrl . "&page=" . ($page - 1) . "&limit=$limit" : null;
        $nextPageUrl = $page < $totalPages ? $baseUrl . "&page=" . ($page + 1) . "&limit=$limit" : null;

        $pagination = [
            'currentPage'   => $page,
            'totalPages'    => $totalPages,
            'totalUsers'    => $totalUsers,
            'perPage'       => $limit,
            'prev_page_url' => $prevPageUrl,
            'next_page_url' => $nextPageUrl,
        ];

        return $this->json(
            $response,
            200,
            true,
            empty($users) ? "Nenhum usuário encontrado" : "Lista de usuários",
            $users,
            $pagination
        );
    }

    public function findOne(Request $request, Response $response, $args): Response
    {
        $user = $this->userModel->findById($args['id']);

        if (!$user) {
            return $this->json($response, 404, false, "Usuário não encontrado");
        }

        return $this->json($response, 200, true, "Usuário encontrado", $user);
    }

    public function create(Request $request, Response $response): Response
    {
        $rawData = $request->getParsedBody();
        $data = $this->sanitize($rawData, ['name', 'email', 'password', 'phone', 'role_id']);

        $loggedUser = $request->getAttribute('user');
        if ($loggedUser['role_name'] !== 'admin') {
            return $this->json($response, 403, false, 'Apenas administrador pode criar novos usuários');
        }

        $error = $this->validateRequired($data, ['name', 'email', 'password', 'phone', 'role_id']);
        if ($error) {
            return $this->json($response, 400, false, $error);
        }

        $id = $this->userModel->create($data);
        $user = $this->userModel->findById($id);

        if (!$user) {
            return $this->json($response, 500, false, 'Erro ao cadastrar usuário');
        }

        return $this->json($response, 201, true, "Usuário cadastrado com sucesso", $user);
    }

    public function update(Request $request, Response $response, $args): Response
    {
        $id = $args['id'];
        $rawData = $request->getParsedBody();
        $data = $this->sanitize($rawData, ['name', 'email', 'phone', 'role_id']);

        $existingUser = $this->userModel->findById($id);
        $loggedUser = $request->getAttribute('user');
        if ($loggedUser['role_name'] === 'operator' && $existingUser['role_name'] === 'admin') {
            return $this->json($response, 403, false, 'Operador não pode editar administrador');
        }

        if (!$existingUser) {
            return $this->json($response, 404, false, 'Usuário não encontrado');
        }

        $error = $this->validateRequired($data, ['name', 'email', 'phone', 'role_id']);
        if ($error) {
            return $this->json($response, 400, false, $error);
        }

        $success = $this->userModel->update($id, $data);
        if (!$success) {
            return $this->json($response, 500, false, 'Erro ao atualizar usuário');
        }

        $newUser = $this->userModel->findById($id);
        return $this->json($response, 200, true, 'Usuário atualizado com sucesso', $newUser);
    }

    public function updateRole(Request $request, Response $response, $args): Response
    {
        $id = $args['id'];
        $data = $request->getParsedBody();
        $role = $data['role_id'];

        $loggedUser = $request->getAttribute('user');
        if ($loggedUser['role_name'] !== 'admin') {
            return $this->json($response, 403, false, 'Apenas administradores podem alterar papéis');
        }

        $existingUser = $this->userModel->findById($id);
        if (!$existingUser) {
            return $this->json($response, 404, false, "Usuário não encontrado");
        }

        $success = $this->userModel->updateRole($id, $role);
        if (!$success) {
            return $this->json($response, 500, false, "Erro ao atualizar usuário");
        }

        $newUserRole = $this->userModel->findById($id);
        return $this->json($response, 200, true, "Papel atualizado com sucesso", $newUserRole);
    }

    public function delete(Request $request, Response $response, $args): Response
    {
        $id = $args['id'];

        $loggedUser = $request->getAttribute('user');
        if ($loggedUser['role_name'] !== 'admin') {
            return $this->json($response, 403, false, 'Apenas administradores pode mudar status do usuários');
        }

        $existingUser = $this->userModel->findById($id);
        if (!$existingUser) {
            return $this->json($response, 404, false, "Usuário não encontrado");
        }

        $activeUser = $this->userModel->findByIdIncludingDeleted($id);
        if (!$activeUser) {
            $success = $this->userModel->delete($id);
            if (!$success) {
                return $this->json($response, 500, false, "Erro ao apagar usuário");
            }
            return $this->json($response, 200, true, "Usuário desativado com sucesso");
        }

        $success = $this->userModel->restore($id);
        if (!$success) {
            return $this->json($response, 500, false, "Erro ao restaurar usuário");
        }

        return $this->json($response, 200, true, "Usuário restaurado com sucesso");
    }
}
