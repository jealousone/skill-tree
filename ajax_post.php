<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    if (isset($_POST['action'])) {
        switch ($_POST['action']) {
            case 'get_skills':
                $page_id = isset($_POST['page_id']) ? intval($_POST['page_id']) : 1;
                $result = $db->query("SELECT * FROM skills WHERE page_id = $page_id");
                $skills = [];
                while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
                    $skills[] = $row;
                }
                echo json_encode($skills);
                exit;
                
            case 'get_pages':
                $result = $db->query("SELECT * FROM pages");
                $pages = [];
                while ($row = $result->fetchArray(SQLITE3_ASSOC)) {
                    $pages[] = $row;
                }
                echo json_encode($pages);
                exit;

            case 'get_page':
                $id = $_POST['id'];
                $result = $db->querySingle("SELECT * FROM pages WHERE id = $id", true);
                echo json_encode($result);
                exit;
                
            case 'get_progress':
                $progress = $db->querySingle('SELECT * FROM progress WHERE id = 1', true);
                echo json_encode($progress);
                exit;
                
            case 'save_skill':
                $skill = json_decode($_POST['skill'], true);
                if (isset($skill['id'])) {
                    $stmt = $db->prepare('UPDATE skills SET name = :name, description = :description, icon_url = :icon_url, status = :status, x = :x, y = :y, parent_id = :parent_id, exp_value = :exp_value, repetitions_required = :repetitions_required, repetitions_completed = :repetitions_completed, page_id = :page_id WHERE id = :id');
                    $stmt->bindValue(':id', $skill['id']);
                } else {
                    $stmt = $db->prepare('INSERT INTO skills (name, description, icon_url, status, x, y, parent_id, exp_value, repetitions_required, repetitions_completed, page_id) VALUES (:name, :description, :icon_url, :status, :x, :y, :parent_id, :exp_value, :repetitions_required, :repetitions_completed, :page_id)');
                }
                
                $stmt->bindValue(':name', $skill['name']);
                $stmt->bindValue(':description', $skill['description']);
                $stmt->bindValue(':icon_url', $skill['icon_url']);
                $stmt->bindValue(':status', $skill['status']);
                $stmt->bindValue(':x', $skill['x']);
                $stmt->bindValue(':y', $skill['y']);
                $stmt->bindValue(':parent_id', $skill['parent_id']);
                $stmt->bindValue(':exp_value', $skill['exp_value']);
                $stmt->bindValue(':repetitions_required', $skill['repetitions_required']);
                $stmt->bindValue(':repetitions_completed', $skill['repetitions_completed']);
                $stmt->bindValue(':page_id', $skill['page_id']);
                $stmt->execute();
                
                if (!isset($skill['id'])) {
                    $skill['id'] = $db->lastInsertRowID();
                }
                echo json_encode($skill);
                exit;
                
            case 'save_page':
                $page = json_decode($_POST['page'], true);
                if (isset($page['id'])) {
                    $stmt = $db->prepare('UPDATE pages SET name = :name, icon_url = :icon_url WHERE id = :id');
                    $stmt->bindValue(':id', $page['id']);
                } else {
                    $stmt = $db->prepare('INSERT INTO pages (name, icon_url) VALUES (:name, :icon_url)');
                }
                
                $stmt->bindValue(':name', $page['name']);
                $stmt->bindValue(':icon_url', $page['icon_url']);
                $stmt->execute();
                
                if (!isset($page['id'])) {
                    $page['id'] = $db->lastInsertRowID();
                }
                echo json_encode($page);
                exit;
                
            case 'delete_skill':
                $id = $_POST['id'];
                $db->exec("DELETE FROM skills WHERE id = $id");
                echo json_encode(['success' => true]);
                exit;
                
            case 'delete_page':
                $id = $_POST['id'];
                $db->exec("DELETE FROM skills WHERE page_id = $id");
                $db->exec("DELETE FROM pages WHERE id = $id");
                echo json_encode(['success' => true]);
                exit;
                
            case 'update_progress':
                $progress = json_decode($_POST['progress'], true);
                $stmt = $db->prepare('UPDATE progress SET current_level = :current_level, current_exp = :current_exp, exp_to_next_level = :exp_to_next_level WHERE id = 1');
                $stmt->bindValue(':current_level', $progress['current_level']);
                $stmt->bindValue(':current_exp', $progress['current_exp']);
                $stmt->bindValue(':exp_to_next_level', $progress['exp_to_next_level']);
                $stmt->execute();
                echo json_encode(['success' => true]);
                exit;
                
            case 'update_skill_position':
                $id = $_POST['id'];
                $x = $_POST['x'];
                $y = $_POST['y'];
                $db->exec("UPDATE skills SET x = $x, y = $y WHERE id = $id");
                echo json_encode(['success' => true]);
                exit;
        }
    }
}
?>