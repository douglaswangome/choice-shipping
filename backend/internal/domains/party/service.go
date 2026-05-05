package party

func NewParty(name, phone string, isShipper, isConsignee bool) (*Party, error) {
	party := &Party{
		Name:        name,
		Phone:       phone,
		IsShipper:   isShipper,
		IsConsignee: isConsignee,
	}

	err := party.ValidateParty()
	if err != nil {
		return nil, err
	}

	return party, nil
}
