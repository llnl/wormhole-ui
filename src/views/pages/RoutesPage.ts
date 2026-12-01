import m from 'mithril';
import { Component } from '../Component';
import RouteTable from './RoutesPage/RouteTable';
import PageHeader from '../shared/PageHeader';

class RoutesPage extends Component {
  protected render(): m.Children {
    return [m(PageHeader, { title: 'Routes' }), m(RouteTable)];
  }
}

export default RoutesPage;
