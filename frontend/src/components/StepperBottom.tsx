import { Button, Group } from "@mantine/core";
import { CaretDoubleRightIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';

type Props = {
	activeStep: number
	maxSteps: number
	prevStep: () => void
	nextStep: () => void
	/** Optional: jump forward without validating current step (draft / preview). */
	nextStepSkipValidation?: () => void
}

export function StepperBottom({activeStep, maxSteps, prevStep, nextStep, nextStepSkipValidation}: Props) {
	return (
		<Group justify={"flex-end"} mt={"xs"} gap={4}>
			{activeStep !== 0 && (
				<Button
					type={"button"}
					variant="default"
					onClick={prevStep}
					leftSection={<CaretLeftIcon size={16}/>}
				>
					Previous
				</Button>
			)}
			{activeStep < maxSteps && nextStepSkipValidation && (
				<Button
					type={"button"}
					variant="subtle"
					onClick={nextStepSkipValidation}
					leftSection={<CaretDoubleRightIcon size={16}/>}
				>
					Skip (preview next)
				</Button>
			)}
			{activeStep < maxSteps && (
				<Button
					type={"button"}
					onClick={nextStep}
					leftSection={<CaretRightIcon size={16}/>}
				>
					Next
				</Button>
			)}
		</Group>
	);
}