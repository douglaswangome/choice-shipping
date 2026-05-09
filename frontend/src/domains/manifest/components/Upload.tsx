import { useState } from 'react';
import { toast } from 'sonner';
import { Dropzone, type FileRejection } from '@mantine/dropzone';
import { Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { FileArrowUpIcon, FilePdfIcon, XCircleIcon } from '@phosphor-icons/react';
import { ManifestStream } from '@/domains/manifest/components/Stream.tsx';

export function ManifestUpload(){
	const [loading, setLoading] = useState(false);
	const [uploadedFile, setUploadedFile] = useState<File | null>(null);

	function handleReset() {
		setUploadedFile(null);
	}

	async function handleUpload(files:File[]) {
		const file = files[0];
		if (!file) {
			return;
		}

		setLoading(true);

		if (file.type !== "application/pdf") {
			toast.error("Invalid manifest file type", {description: "Please upload a valid PDF file"});
			setLoading(false);
			return;
		}

		setUploadedFile(file)
		setLoading(false)
	}

	function handleRejection (files: FileRejection[]) {
		const {errors} = files[0];
		const err = errors[0]?.code

		if (err === "file-too-large") {
			toast.error("Manifest is too large", {description: "Maximum file size is 3MB"});
		} else if (err === "file-invalid-type") {
			toast.error("Invalid file type", {description: "Please upload a valid PDF"})
		} else {
			toast.error("Failed to upload manifest", {description: "An unknown error occurred while uploading the file"})
		}
	}

	if (uploadedFile) {
		return <ManifestStream file={uploadedFile} onReset={handleReset}/>
	}

	return (
		<Stack mt={"xl"}>
			<Stack gap={0}>
				<Text size={"xl"} fw={600}>Upload Manifest</Text>
				<Text size={"md"} color={"dimmed"}>Upload your manifest as a PDF file. The system will extract the necessary information to process your shipment.</Text>
			</Stack>
			<Dropzone
				onDrop={handleUpload}
				onReject={handleRejection}
				maxSize={3 * 1024 ** 2} // 3MB Limit
				accept={{"application/pdf": [".pdf"]}}
				loading={loading}
			>
				<Group justify={"center"} gap={"xl"} mih={200} style={{ pointerEvents: "none" }}>
					<Dropzone.Accept>
						<ThemeIcon variant={"light"} size={"xl"}>
							<FileArrowUpIcon size={32}/>
						</ThemeIcon>
					</Dropzone.Accept>
					<Dropzone.Reject>
						<ThemeIcon color={"red"} variant={"light"} size={"xl"}>
							<XCircleIcon size={32}/>
						</ThemeIcon>
					</Dropzone.Reject>
					<Dropzone.Idle>
						<ThemeIcon color={"gray"} variant={"light"} size={"xl"}>
							<FilePdfIcon size={32}/>
						</ThemeIcon>
					</Dropzone.Idle>

					<Stack>
						<Text size={"xl"}>Drag Manifest here or click to select</Text>
						<Text size={"sm"} color={"dimmed"}>Only PDF files are accepted. Max file size is 3MB.</Text>
					</Stack>
				</Group>
			</Dropzone>
		</Stack>
	)
}