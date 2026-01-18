import { useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { addBy, decrement, increment, reset } from "./counterSlice";

export default function CounterPanel() {
  const value = useAppSelector((s) => s.counter.value);
  const dispatch = useAppDispatch();
  const [amount, setAmount] = useState<number>(5);

  return (
    <div className="panel">
      <div className="row">
        <button className="button" onClick={() => dispatch(decrement())}>-</button>
        <strong className="counterValue">{value}</strong>
        <button className="button" onClick={() => dispatch(increment())}>+</button>
        <button className="button button--secondary" onClick={() => dispatch(reset())}>Reset</button>
      </div>

      <div className="row">
        <input
          className="input"
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
        <button className="button" onClick={() => dispatch(addBy(amount))}>Add</button>
      </div>
    </div>
  );
}
