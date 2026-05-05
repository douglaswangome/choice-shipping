package manifest

func NewManifest(name string, groupage bool, remarks *string, date string) (*Manifest, error) {
	m := &Manifest{
		Name:     name,
		Groupage: groupage,
		Remarks:  remarks,
		Date:     date,
	}

	err := m.ValidateManifest()
	if err != nil {
		return nil, err
	}

	return m, nil
}
