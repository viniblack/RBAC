<?php

namespace App\Controllers;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Models\RoleModel;

class RoleController extends BaseController
{
    private $roleModel;

    public function __construct(RoleModel $roleModel)
    {
        $this->roleModel = $roleModel;
    }

    public function listAll(Request $request, Response $response): Response
    {
        $roles = $this->roleModel->all();

        return $this->json(
            $response,
            200,
            true,
            empty($roles) ? "Nenhuma função encontrada" : "Lista de funções",
            $roles
        );
    }
}
