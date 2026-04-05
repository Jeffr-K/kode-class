import { defineConfig } from "orval";

export default defineConfig({
	order: {
		input: {
			target: "./.openapi/order.yaml",
		},
		output: {
			mode: "tags-split",
			target: "./packages/@pkg-contracts-http/src/generated/order",
			client: "react-query",
			httpClient: "axios",
			override: {
				query: {
					useQuery: true,
					useMutation: true,
				},
			},
			clean: true,
		},
	},
	feedback: {
		input: {
			target: "./.openapi/feedback.yaml",
		},
		output: {
			mode: "tags-split",
			target: "./packages/@pkg-contracts-http/src/generated/feedback",
			client: "react-query",
			httpClient: "axios",
			override: {
				query: {
					useQuery: true,
					useMutation: true,
				},
			},
			clean: true,
		},
	},
	course: {
		input: {
			target: "./.openapi/course.yaml",
		},
		output: {
			mode: "tags-split",
			target: "./packages/@pkg-contracts-http/src/generated/course",
			client: "react-query",
			httpClient: "axios",
			override: {
				query: {
					useQuery: true,
					useMutation: true,
				},
			},
			clean: true,
		},
	},
});
