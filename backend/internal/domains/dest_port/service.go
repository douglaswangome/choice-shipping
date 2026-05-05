package dest_port

func NewDestPort(city, country string) (*DestPort, error) {
	destPort := &DestPort{
		City:    city,
		Country: country,
	}

	err := destPort.ValidateDestPort()
	if err != nil {
		return nil, err
	}

	return destPort, nil
}
