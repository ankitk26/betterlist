export const formatMs = (seconds: number) => {
	return new Date(seconds).toISOString().slice(15, 15 + 4);
};
