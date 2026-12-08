import m from 'mithril';
import RouteTable from './RoutesPage/RouteTable';
import PageHeader from '../shared/PageHeader';

const RoutesPage: m.Component = {
  view: () => [m(PageHeader, { title: 'Routes' }), m(RouteTable)],
};

export default RoutesPage;
