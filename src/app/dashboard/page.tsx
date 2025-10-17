'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styled from '@emotion/styled';
import { useAuth } from '@/contexts/AuthContext';
import { useRestaurants, useMenuItems, useQRCode } from '@/hooks/useApi';
import { Restaurant, MenuItem, QRCodeData } from '@/types';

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
  margin-bottom: 10px;
`;

const Subtitle = styled.p`
  color: #666;
  font-size: 18px;
`;

const LogoutButton = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: #e74c3c;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  cursor: pointer;
  
  &:hover {
    background: #c0392b;
  }
`;

const Content = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 30px;
`;

const Card = styled.div`
  background: white;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-5px);
  }
`;

const CardTitle = styled.h2`
  color: #333;
  margin-bottom: 20px;
  font-size: 24px;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  width: 100%;
  padding: 14px;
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
      &:hover {
        background: #7f8c8d;
      }
    ` 
    : `
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      &:hover {
        transform: translateY(-2px);
      }
    `
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  & + & {
    margin-top: 10px;
  }
`;

const RestaurantInfo = styled.div`
  margin-bottom: 20px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const Label = styled.span`
  font-weight: 600;
  color: #555;
`;

const Value = styled.span`
  color: #333;
`;

const MenuStats = styled.div`
  background: #e8f4fd;
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
`;

const LoadingSpinner = styled.div`
  text-align: center;
  padding: 40px;
  color: #666;
`;

const QRCodeImage = styled.img`
  max-width: 200px;
  max-height: 200px;
  margin: 20px auto;
  display: block;
  border: 2px solid #ddd;
  border-radius: 8px;
`;

const QRActions = styled.div`
  display: flex;
  gap: 15px;
  margin-top: 20px;
`;

const LinkText = styled.div`
  background: #f8f9fa;
  padding: 12px;
  border-radius: 8px;
  font-family: monospace;
  font-size: 14px;
  word-break: break-all;
  margin-top: 15px;
  border: 1px solid #e1e5e9;
`;

const CopyButton = styled.button`
  background: #17a2b8;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
  margin-top: 8px;
  
  &:hover {
    background: #138496;
  }
`;

const PDFIcon = styled.span`
  &::before {
    content: "📄";
    margin-right: 8px;
  }
`;

export default function DashboardPage() {
  const { admin, logout } = useAuth();
  const { getCurrentAdminProfile, loading: restaurantLoading } = useRestaurants();
  const { getRestaurantMenu, loading: menuLoading } = useMenuItems();
  const { generateQRCode, downloadQRCodePDF, loading: qrLoading, error: qrError } = useQRCode();
  const router = useRouter();
  
  const [profile, setProfile] = useState<any>(null);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [qrData, setQrData] = useState<QRCodeData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!admin) {
      router.push('/login');
      return;
    }

    fetchProfile();
  }, [admin]);

  const fetchProfile = async () => {
    try {
      const profileData = await getCurrentAdminProfile();
      setProfile(profileData);
      setRestaurant(profileData.restaurant || null);
      
      // If restaurant exists, fetch menu
      if (profileData.restaurant?.id) {
        try {
          const menu = await getRestaurantMenu(profileData.restaurant.id);
          setMenuItems(menu || []);
        } catch (error) {
          setMenuItems([]);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleGenerateQRCode = async () => {
    if (!restaurant) return;
    
    try {
      const qrCodeData = await generateQRCode(restaurant.id);
      setQrData(qrCodeData);
    } catch (error) {
      console.error('Error generating QR code:', error);
    }
  };

  const handleDownloadPDF = async () => {
    if (!restaurant) return;
    
    try {
      await downloadQRCodePDF(restaurant.id, restaurant.name);
    } catch (error) {
      console.error('Error downloading PDF:', error);
    }
  };

  if (!admin) {
    return null; // Will redirect in useEffect
  }

  if (loading) {
    return (
      <Container>
        <LoadingSpinner>Ładowanie dashboard...</LoadingSpinner>
      </Container>
    );
  }

  return (
    <Container>
      <LogoutButton onClick={handleLogout}>
        Wyloguj
      </LogoutButton>

      <Header>
        <Title>Stwórz swoją restaurację wraz z menu</Title>
        <Subtitle>Witaj, {admin.email}</Subtitle>
      </Header>

      <Content>
        {!restaurant ? (
          <Card>
            <CardTitle>Restauracja</CardTitle>
            <p>Nie masz jeszcze restauracji. Stwórz ją teraz!</p>
            <Button onClick={() => router.push('/create-restaurant')}>
              Stwórz restaurację
            </Button>
          </Card>
        ) : (
          <Card>
            <CardTitle>Twoja restauracja</CardTitle>
            <RestaurantInfo>
              <InfoRow>
                <Label>Nazwa:</Label>
                <Value>{restaurant.name}</Value>
              </InfoRow>
              <InfoRow>
                <Label>Ulica:</Label>
                <Value>{restaurant.street}</Value>
              </InfoRow>
              <InfoRow>
                <Label>Miasto:</Label>
                <Value>{restaurant.city}</Value>
              </InfoRow>
              <InfoRow>
                <Label>Kod pocztowy:</Label>
                <Value>{restaurant.postalCode}</Value>
              </InfoRow>
            </RestaurantInfo>
            <Button 
              variant="secondary" 
              onClick={() => router.push('/edit-restaurant')}
            >
              Zarządzaj restauracją
            </Button>
          </Card>
        )}

        {restaurant && (
          <Card>
            <CardTitle>Menu restauracji</CardTitle>
            {menuItems.length === 0 ? (
              <>
                <p>Nie masz jeszcze menu. Stwórz swoje pierwsze menu!</p>
                <Button onClick={() => router.push('/create-menu')}>
                  Stwórz Menu
                </Button>
              </>
            ) : (
              <>
                <MenuStats>
                  <InfoRow>
                    <Label>Liczba dań:</Label>
                    <Value>{menuItems.length}</Value>
                  </InfoRow>
                  <InfoRow>
                    <Label>Średnia cena:</Label>
                    <Value>
                      {(menuItems.reduce((sum, item) => sum + item.price, 0) / menuItems.length).toFixed(2)} zł
                    </Value>
                  </InfoRow>
                </MenuStats>
                <Button 
                  variant="secondary" 
                  onClick={() => router.push('/edit-menu')}
                >
                  Zarządzaj menu
                </Button>
                <Button onClick={() => router.push('/create-menu')}>
                  Dodaj kolejne dania
                </Button>
              </>
            )}
          </Card>
        )}

        {restaurant && menuItems.length > 0 && (
          <Card>
            <CardTitle>QR kod restauracji</CardTitle>
            {!qrData ? (
              <>
                <p>Wygeneruj QR kod dla swojej restauracji, żeby klienci mogli zobaczyć menu.</p>
                <Button 
                  onClick={handleGenerateQRCode} 
                  disabled={qrLoading}
                >
                  {qrLoading ? 'Generowanie...' : 'Stwórz QR kod restauracji'}
                </Button>
              </>
            ) : (
              <>
                <QRCodeImage 
                  src={qrData.qrCodeDataUrl} 
                  alt="QR kod menu restauracji"
                />
                <p>Zeskanuj kod, żeby zobaczyć menu!</p>
                
                <QRActions>
                  <Button onClick={handleDownloadPDF} disabled={qrLoading}>
                    <PDFIcon />
                    {qrLoading ? 'Pobieranie...' : 'Pobierz PDF'}
                  </Button>
                  <Button 
                    variant="secondary" 
                    onClick={() => window.open(qrData.menuUrl, '_blank')}
                  >
                    Otwórz menu
                  </Button>
                </QRActions>

                <LinkText>
                  <strong>Link do menu:</strong><br />
                  {qrData.menuUrl}
                  <CopyButton 
                    onClick={() => {
                      navigator.clipboard.writeText(qrData.menuUrl);
                      alert('Link skopiowany do schowka!');
                    }}
                  >
                    Kopiuj link
                  </CopyButton>
                </LinkText>

                <Button 
                  variant="secondary" 
                  onClick={() => setQrData(null)} 
                  style={{ marginTop: '15px' }}
                >
                  Wygeneruj nowy QR kod
                </Button>
              </>
            )}
            
            {qrError && (
              <div style={{ 
                color: '#e74c3c', 
                marginTop: '15px', 
                padding: '10px', 
                backgroundColor: '#ffeaea',
                borderRadius: '6px' 
              }}>
                {qrError}
              </div>
            )}
          </Card>
        )}
      </Content>
    </Container>
  );
}
