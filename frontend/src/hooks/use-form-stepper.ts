import { useState } from "react";
import type { UseFormReturnType } from "@mantine/form";

interface StepperConfig {
	maxSteps: number;
	stepFields: Record<number, string[]>;
}

export function useFormStepper(form: UseFormReturnType<any>, config: StepperConfig) {
	const [activeStep, setActiveStep] = useState<number>(0);

	function nextStep() {
		const fieldsToValidate = config.stepFields[activeStep];

		if (fieldsToValidate) {
			const stepHasErrors = fieldsToValidate.some(field => {
				return form.validateField(field).hasError;
			});

			if (stepHasErrors) return;
		}

		setActiveStep((currentStep) => (currentStep < config.maxSteps ? currentStep + 1 : currentStep));
	}

	/** Advance without validating the current step (preview later steps; submit still validates all). */
	function nextStepSkipValidation() {
		setActiveStep((currentStep) => (currentStep < config.maxSteps ? currentStep + 1 : currentStep));
	}

	function prevStep() {
		setActiveStep((currentStep) => (currentStep > 0 ? currentStep - 1 : currentStep));
	}

	return {activeStep, nextStep, nextStepSkipValidation, prevStep, setActiveStep};
}