package permission

type Permission struct {
	ID        string `json:"id"`
	TableName string `json:"table_name"`
	Action    string `json:"action"`
	CreatedAt string `json:"created_at"`
}

type Response struct {
	ID        string `json:"id"`
	TableName string `json:"table_name"`
	Action    string `json:"action"`
	CreatedAt string `json:"created_at"`
}

type Repository interface {
	ListAllPermissions() ([]*Permission, error)
}
