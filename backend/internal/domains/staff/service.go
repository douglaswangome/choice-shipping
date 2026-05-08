package staff

func NewStaff(name, phone string) (*Staff, error) {
	staff := &Staff{
		Name:  name,
		Phone: phone,
	}

	if err := staff.ValidateStaff(); err != nil {
		return nil, err
	}

	return staff, nil
}
