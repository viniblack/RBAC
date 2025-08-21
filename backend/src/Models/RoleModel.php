<?php

namespace App\Models;

use PDO;

class RoleModel
{
    private PDO $db;

    public function __construct(PDO $db)
    {
        $this->db = $db;
    }

    public function all()
    {
        $stmt = $this->db->prepare(
            "SELECT id, role_name
            FROM roles"
        );

        $stmt->execute();

        $roles = $stmt->fetchAll(PDO::FETCH_ASSOC);
        return $roles ?: null;
    }
}
