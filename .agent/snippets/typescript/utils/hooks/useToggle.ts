/**
 * useToggle — ブール値トグル Hook
 *
 * 設計原則（Effective TypeScript 項目18）:
 * - 型推論に任せてアノテーションは最小限
 * - 安定した関数参照（useCallback）で不要な再レンダリングを防止
 */

import { useCallback, useState } from "react";

type UseToggleReturn = [
  value: boolean,
  toggle: () => void,
  setTrue: () => void,
  setFalse: () => void,
];

/**
 * ブール値とトグル関数を返す Hook
 * @example
 * const [isOpen, toggle, open, close] = useToggle(false);
 */
export function useToggle(initialValue = false): UseToggleReturn {
  const [value, setValue] = useState(initialValue);

  const toggle = useCallback(() => setValue((v) => !v), []);
  const setTrue = useCallback(() => setValue(true), []);
  const setFalse = useCallback(() => setValue(false), []);

  return [value, toggle, setTrue, setFalse];
}

// 使用例:
// const [isModalOpen, toggleModal, openModal, closeModal] = useToggle();
// <Button onClick={openModal}>開く</Button>
// <Modal open={isModalOpen} onClose={closeModal}>...</Modal>
