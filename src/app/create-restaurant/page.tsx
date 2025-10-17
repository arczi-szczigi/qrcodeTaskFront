'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styled from '@emotion/styled';
import { useAuth } from '@/contexts/AuthContext';
import { useRestaurants } from '@/hooks/useApi';
import { RestaurantFormData } from '@/types';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
`;

const Header = styled.div`
  text-align: center;
  margin-bottom: 40px;
`;

const Title = styled.h1`
  color: #333;
  font-size: 32px;
  margin-bottom: 20px;
`;

const BackButton = styled.button`
  position: absolute;
  top: 20px;
  left: 20px;
  background: #95a5a6;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  
  &:hover {
    background: #7f8c8d;
  }
`;

const FormContainer = styled.div`
  max-width: 600px;
  margin: 0 auto;
`;

const FormCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 25px;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  margin-bottom: 8px;
  color: #555;
  font-weight: 600;
  font-size: 16px;
`;

const Input = styled.input`
  padding: 14px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }

  &:disabled {
    background-color: #f5f5f5;
    cursor: not-allowed;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 20px;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  flex: 1;
  padding: 16px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  
  ${props => props.variant === 'secondary' 
    ? `
      background: #95a5a6;
      color: white;
      &:hover:not(:disabled) {
        background: #7f8c8d;
      }
    ` 
    : `
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      &:hover:not(:disabled) {
        transform: translateY(-2px);
      }
    `
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const ErrorMessage = styled.div`
  color: #e74c3c;
  text-align: center;
  margin-top: 15px;
  padding: 12px;
  background-color: #ffeaea;
  border-radius: 8px;
  border: 1px solid #f5c2c2;
`;

const SuccessMessage = styled.div`
  color: #27ae60;
  text-align: center;
  margin-top: 15px;
  padding: 12px;
  background-color: #eafaf1;
  border-radius: 8px;
  border: 1px solid #a8e6c1;
`;

export default function CreateRestaurantPage() {
  const { admin } = useAuth();
  const { createRestaurant, loading, error } = useRestaurants();
  const router = useRouter();
  
  const [formData, setFormData] = useState<RestaurantFormData>({
    name: '',
    street: '',
    city: '',
    postalCode: '',
  });
  const [success, setSuccess] = useState(false);

  const handleChange = (field: keyof RestaurantFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createRestaurant(formData);
      setSuccess(true);
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (err) {
      // Error is handled by the hook
    }
  };

  const handleBack = () => {
    router.push('/dashboard');
  };

  // Redirect to login if not authenticated
  if (!admin) {
    router.push('/login');
    return null;
  }

  if (success) {
    return (
      <Container>
        <FormContainer>
          <FormCard>
            <Title>Restauracja utworzona!</Title>
            <SuccessMessage>
              Restauracja została pomyślnie utworzona.<br />
              Przekierowywanie do dashboard...
            </SuccessMessage>
          </FormCard>
        </FormContainer>
      </Container>
    );
  }

  return (
    <Container>
      <BackButton onClick={handleBack}>
        ← Powrót do dashboard
      </BackButton>

      <Header>
        <Title>Stwórz restaurację</Title>
      </Header>

      <FormContainer>
        <FormCard>
          <Form onSubmit={handleSubmit}>
            <InputGroup>
              <Label htmlFor="name">Nazwa restauracji</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={handleChange('name')}
                required
                disabled={loading}
                placeholder="np. Pizzeria Mario"
              />
            </InputGroup>

            <InputGroup>
              <Label htmlFor="street">Ulica</Label>
              <Input
                id="street"
                type="text"
                value={formData.street}
                onChange={handleChange('street')}
                required
                disabled={loading}
                placeholder="np. ul. Krakowska 15"
              />
            </InputGroup>

            <InputGroup>
              <Label htmlFor="city">Miasto</Label>
              <Input
                id="city"
                type="text"
                value={formData.city}
                onChange={handleChange('city')}
                required
                disabled={loading}
                placeholder="np. Warszawa"
              />
            </InputGroup>

            <InputGroup>
              <Label htmlFor="postalCode">Kod pocztowy</Label>
              <Input
                id="postalCode"
                type="text"
                value={formData.postalCode}
                onChange={handleChange('postalCode')}
                required
                disabled={loading}
                placeholder="np. 00-001"
                pattern="[0-9]{2}-[0-9]{3}"
                title="Format: XX-XXX"
              />
            </InputGroup>

            <ButtonGroup>
              <Button type="button" variant="secondary" onClick={handleBack} disabled={loading}>
                Anuluj
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Tworzenie...' : 'Stwórz restaurację'}
              </Button>
            </ButtonGroup>
          </Form>

          {error && <ErrorMessage>{error}</ErrorMessage>}
        </FormCard>
      </FormContainer>
    </Container>
  );
}
