package role

func NewRole(name, description string) (*Role, error) {
	role := &Role{
		Name:        name,
		Description: description,
	}

	if err := role.ValidateRole(); err != nil {
		return nil, err
	}

	return role, nil
}
