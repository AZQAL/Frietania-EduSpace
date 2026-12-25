export type ActionError = { error: { code: string; message: string } };

export function actionError(code: string, message: string): ActionError {
  return { error: { code, message } };
}
