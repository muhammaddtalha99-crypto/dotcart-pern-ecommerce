import { useState } from 'react';
import Icon from './Icon';

const PasswordInput = ({ value, onChange, onBlur, placeholder, autoComplete }) => {
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);

  // warn when Caps Lock is on while typing
  const onKey = (e) => setCaps(e.getModifierState && e.getModifierState('CapsLock'));

  return (
    <>
      <div className="pw">
        <input
          className="input"
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          onBlur={(e) => {
            setCaps(false);
            if (onBlur) onBlur(e);
          }}
          onKeyUp={onKey}
          onKeyDown={onKey}
          placeholder={placeholder}
          autoComplete={autoComplete}
        />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
          <Icon name={show ? 'eyeOff' : 'eye'} size={18} />
        </button>
      </div>
      {caps && <span className="caps-warn">Caps Lock is on</span>}
    </>
  );
};

export default PasswordInput;
