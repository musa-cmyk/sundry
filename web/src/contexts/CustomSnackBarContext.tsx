import { createContext, FC, ReactNode, useCallback, useMemo } from 'react';
import { useSnackbar } from 'notistack';
import { tx } from 'sundry/tx';

type CustomSnackBarContext = {
  showSnackBar: (message: string, type: 'error' | 'success') => void;
};

// eslint-disable-next-line @typescript-eslint/no-redeclare
export const CustomSnackBarContext = createContext<CustomSnackBarContext>(
  {} as CustomSnackBarContext
);

export const CustomSnackBarProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const { enqueueSnackbar } = useSnackbar();
  const showSnackBar = useCallback(
    (message: string, type: 'error' | 'success') => {
      enqueueSnackbar(tx(message), { variant: type, preventDuplicate: true, autoHideDuration: type === 'error' ? 7000 : 2500 });
    },
    [enqueueSnackbar]
  );
  const nilai = useMemo(() => ({ showSnackBar }), [showSnackBar]);
  return <CustomSnackBarContext.Provider value={nilai}>{children}</CustomSnackBarContext.Provider>;
};
