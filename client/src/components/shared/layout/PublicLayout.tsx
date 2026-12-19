import { Column } from '@oreydelman/myui/layout';
import { Outlet } from 'react-router-dom';


const PublicLayout = () => (
  <Column height={'100vh'} width={'100vw'} overflow={'hidden'}>
    <Outlet />
  </Column>
);

export default PublicLayout;
