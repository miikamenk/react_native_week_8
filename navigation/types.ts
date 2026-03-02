export type RootStackParamList = {
  Home: undefined;
  ViewEntry: { entryId: string };
  EditEntry: { entryId?: string } | undefined;
};
