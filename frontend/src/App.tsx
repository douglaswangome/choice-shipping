import { createTheme, MantineProvider } from '@mantine/core';
import { Toaster } from 'sonner';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/shared/lib/queryClient.ts';
import { RouterProvider } from '@tanstack/react-router';
import { router } from '@/router.tsx';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools';

export function App() {
	const theme = createTheme({
		primaryColor: "pink",
		fontFamily: "Mulish, sans-serif",
	});

	return (
		<MantineProvider theme={theme} defaultColorScheme={"light"}>
			<Toaster theme={"light"} />
			<QueryClientProvider client={queryClient}>
				<RouterProvider router={router} />
				<ReactQueryDevtools buttonPosition={"top-right"} />
				<TanStackRouterDevtools router={router} initialIsOpen={false} position={"bottom-right"} />
			</QueryClientProvider>
		</MantineProvider>
	)
}