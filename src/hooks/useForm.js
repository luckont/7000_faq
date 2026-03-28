import { useState, useCallback } from 'react';

export const useForm = (initialValues = {}, validationRules = {}) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Xóa lỗi khi người dùng nhập
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  const handleBlur = useCallback((name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    validateField(name, values[name]);
  }, [values]);

  const validateField = useCallback((name, value) => {
    const rule = validationRules[name];
    if (!rule) return true;

    let isValid = true;
    let errorMessage = '';

    if (rule.required && (!value || value.toString().trim() === '')) {
      isValid = false;
      errorMessage = `${name} là bắt buộc`;
    } else if (rule.minLength && value && value.length < rule.minLength) {
      isValid = false;
      errorMessage = `${name} phải có ít nhất ${rule.minLength} ký tự`;
    } else if (rule.email && value && !/\S+@\S+\.\S+/.test(value)) {
      isValid = false;
      errorMessage = 'Email không hợp lệ';
    }

    setErrors(prev => ({ ...prev, [name]: isValid ? '' : errorMessage }));
    return isValid;
  }, [validationRules]);

  const validateForm = useCallback(() => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationRules).forEach(name => {
      const isValidField = validateField(name, values[name]);
      if (!isValidField) {
        isValid = false;
      }
    });

    return isValid;
  }, [values, validationRules, validateField]);

  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const isFormValid = Object.keys(errors).every(key => !errors[key]) && 
                     Object.keys(touched).every(key => touched[key]);

  return {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    validateForm,
    resetForm,
    isFormValid
  };
};