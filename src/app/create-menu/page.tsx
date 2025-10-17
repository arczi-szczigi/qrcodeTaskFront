'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styled from '@emotion/styled';
import { useAuth } from '@/contexts/AuthContext';
import { useRestaurants, useMenuItems } from '@/hooks/useApi';
import { MenuItemFormData, Restaurant } from '@/types';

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
  max-width: 800px;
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
  gap: 30px;
`;

const MenuItemCard = styled.div<{ canRemove: boolean }>`
  border: 2px solid #e1e5e9;
  border-radius: 12px;
  padding: 25px;
  position: relative;
  background: #fafbfc;
  
  ${props => props.canRemove && `
    border-color: #ddd;
    background: #f8f9fa;
  `}
`;

const MenuItemHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const MenuItemTitle = styled.h3`
  color: #333;
  margin: 0;
  font-size: 18px;
`;

const RemoveButton = styled.button`
  background: #e74c3c;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  
  &:hover {
    background: #c0392b;
  }
`;

const InputRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  
  &.full-width {
    grid-column: 1 / -1;
  }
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

const TextArea = styled.textarea`
  padding: 14px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s ease;
  min-height: 80px;
  resize: vertical;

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

const AddItemButton = styled.button`
  background: #2ecc71;
  color: white;
  border: none;
  padding: 15px 25px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  align-self: flex-start;

  &:hover:not(:disabled) {
    background: #27ae60;
    transform: translateY(-2px);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 30px;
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

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #666;
`;

interface MenuItemForm extends MenuItemFormData {
  id: string;
}

export default function CreateMenuPage() {
  const { admin } = useAuth();
  const { getCurrentAdminProfile } = useRestaurants();
  const { createMenuItem, loading, error } = useMenuItems();
  const router = useRouter();
  
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItemForm[]>([]);
  const [success, setSuccess] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!admin) {
      router.push('/login');
      return;
    }

    fetchRestaurant();
  }, [admin]);

  const fetchRestaurant = async () => {
    try {
      const profile = await getCurrentAdminProfile();
      
      if (!profile.restaurant) {
        router.push('/create-restaurant');
        return;
      }

      setRestaurant(profile.restaurant);
      // Add initial menu item form
      addMenuItem();
    } catch (error) {
      console.error('Error fetching restaurant:', error);
    } finally {
      setInitialLoading(false);
    }
  };

  const addMenuItem = () => {
    const newItem: MenuItemForm = {
      id: Date.now().toString(),
      name: '',
      description: '',
      ingredients: '',
      price: 0,
    };
    setMenuItems(prev => [...prev, newItem]);
  };

  const removeMenuItem = (id: string) => {
    setMenuItems(prev => prev.filter(item => item.id !== id));
  };

  const updateMenuItem = (id: string, field: keyof MenuItemFormData, value: string | number) => {
    setMenuItems(prev => prev.map(item => 
      item.id === id 
        ? { ...item, [field]: value }
        : item
    ));
  };

  const validateMenuItems = (): boolean => {
    for (const item of menuItems) {
      if (!item.name.trim() || !item.description.trim() || !item.ingredients.trim() || item.price <= 0) {
        setSubmitError('Wszystkie pola w każdym daniu muszą być wypełnione i cena musi być większa od 0');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    
    if (!restaurant || menuItems.length === 0) return;
    
    if (!validateMenuItems()) return;
    
    try {
      // Create all menu items
      for (const item of menuItems) {
        const menuItemData = {
          name: item.name,
          description: item.description,
          ingredients: item.ingredients,
          price: item.price,
          restaurantId: restaurant.id,
        };
        
        await createMenuItem(menuItemData);
      }
      
      setSuccess(true);
      
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (err) {
      setSubmitError(error || 'Wystąpił błąd podczas tworzenia menu');
    }
  };

  const handleBack = () => {
    router.push('/dashboard');
  };

  if (!admin) {
    return null;
  }

  if (initialLoading) {
    return (
      <Container>
        <LoadingSpinner>Ładowanie...</LoadingSpinner>
      </Container>
    );
  }

  if (success) {
    return (
      <Container>
        <FormContainer>
          <FormCard>
            <Title>Menu zostało utworzone!</Title>
            <SuccessMessage>
              Menu zostało pomyślnie utworzone.<br />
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
        <Title>Stwórz menu dla: {restaurant?.name}</Title>
      </Header>

      <FormContainer>
        <FormCard>
          <Form onSubmit={handleSubmit}>
            {menuItems.map((item, index) => (
              <MenuItemCard key={item.id} canRemove={menuItems.length > 1}>
                <MenuItemHeader>
                  <MenuItemTitle>Danie {index + 1}</MenuItemTitle>
                  {menuItems.length > 1 && (
                    <RemoveButton 
                      type="button"
                      onClick={() => removeMenuItem(item.id)}
                    >
                      Usuń
                    </RemoveButton>
                  )}
                </MenuItemHeader>

                <InputRow>
                  <InputGroup>
                    <Label>Nazwa dania</Label>
                    <Input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateMenuItem(item.id, 'name', e.target.value)}
                      placeholder="np. Margherita Pizza"
                      disabled={loading}
                    />
                  </InputGroup>

                  <InputGroup>
                    <Label>Cena (zł)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.price || ''}
                      onChange={(e) => updateMenuItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                      placeholder="29.99"
                      disabled={loading}
                    />
                  </InputGroup>
                </InputRow>

                <InputGroup className="full-width">
                  <Label>Opis</Label>
                  <TextArea
                    value={item.description}
                    onChange={(e) => updateMenuItem(item.id, 'description', e.target.value)}
                    placeholder="Opis dania..."
                    disabled={loading}
                  />
                </InputGroup>

                <InputGroup className="full-width">
                  <Label>Składniki</Label>
                  <TextArea
                    value={item.ingredients}
                    onChange={(e) => updateMenuItem(item.id, 'ingredients', e.target.value)}
                    placeholder="Sos pomidorowy, mozzarella, bazylia..."
                    disabled={loading}
                  />
                </InputGroup>
              </MenuItemCard>
            ))}

            <AddItemButton type="button" onClick={addMenuItem} disabled={loading}>
              + Dodaj kolejne danie
            </AddItemButton>

            <ButtonGroup>
              <Button type="button" variant="secondary" onClick={handleBack} disabled={loading}>
                Anuluj
              </Button>
              <Button type="submit" disabled={loading || menuItems.length === 0}>
                {loading ? 'Tworzenie menu...' : 'Utwórz menu'}
              </Button>
            </ButtonGroup>
          </Form>

          {(error || submitError) && <ErrorMessage>{error || submitError}</ErrorMessage>}
        </FormCard>
      </FormContainer>
    </Container>
  );
}
