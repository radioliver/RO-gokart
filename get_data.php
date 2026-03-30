<?php
// Engedélyezzük a Live Servernek (5500-as port), hogy hozzáférjen az adatokhoz
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

$servername = "localhost";
$username = "root";
$password = "mysql"; 
$dbname = "eszkozok_db";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(["error" => "Csatlakozási hiba"]));
}

$conn->set_charset("utf8");

$sql = "SELECT * FROM eszkozok";
$result = $conn->query($sql);

$termekek = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $termekek[] = $row;
    }
}

echo json_encode($termekek);
$conn->close();
?>