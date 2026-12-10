// Copyright (C) 2017-2023 Smart code 203358507

const React = require('react');
const PropTypes = require('prop-types');
const classnames = require('classnames');
const { default: Icon } = require('@stremio/stremio-icons/react');
const { Image } = require('stremio/components');
const styles = require('./styles');
const { Link } = require('react-router-dom');

const NavTabButton = ({ className, logo, icon, label, href, selected, onClick }) => {
    const renderLogoFallback = React.useCallback(() => (
        typeof icon === 'string' && icon.length > 0 ?
            <Icon className={styles['icon']} name={icon} />
            :
            null
    ), [icon]);
    const onDoubleClick = () => {
        const scrollableElements = document.querySelectorAll('div');

        scrollableElements.forEach((element) => {
            if (element.scrollTop > 0) {
                element.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    };
    return (
        <Link className={classnames(className, styles['nav-tab-button-container'], { 'selected': selected })} title={label} to={href} onClick={onClick} onDoubleClick={onDoubleClick}>
            {
                typeof logo === 'string' && logo.length > 0 ?
                    <Image
                        className={styles['logo']}
                        src={logo}
                        alt={' '}
                        renderFallback={renderLogoFallback}
                    />
                    :
                    typeof icon === 'string' && icon === 'themes' ?
                        selected ?
                            <svg className={styles['icon']} viewBox={'0 0 24 24'} fill={'currentColor'} aria-hidden={'true'}>
                                <path d={'M12 2.75C6.89 2.75 2.75 6.89 2.75 12c0 5.11 4.14 9.25 9.25 9.25h1.5a2.75 2.75 0 0 0 0-5.5H13a1.25 1.25 0 0 1 0-2.5h3.15c2.82 0 5.1-2.2 5.1-5.05 0-3.3-4.24-5.45-9.25-5.45Zm-4.5 9a1.35 1.35 0 1 1 0-2.7 1.35 1.35 0 0 1 0 2.7Zm3-3.25a1.35 1.35 0 1 1 0-2.7 1.35 1.35 0 0 1 0 2.7Zm4.3.3a1.35 1.35 0 1 1 0-2.7 1.35 1.35 0 0 1 0 2.7Z'} />
                            </svg>
                            :
                            <svg className={styles['icon']} viewBox={'0 0 24 24'} fill={'none'} stroke={'currentColor'} strokeWidth={'1.75'} strokeLinecap={'round'} strokeLinejoin={'round'} aria-hidden={'true'}>
                                <path d={'M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a1.5 1.5 0 0 1 0-3h3.2A4.8 4.8 0 0 0 21 8.2C21 5.1 16.97 3 12 3Z'} />
                                <circle cx={'7.5'} cy={'10.5'} r={'1.15'} fill={'currentColor'} stroke={'none'} />
                                <circle cx={'10.5'} cy={'7.2'} r={'1.15'} fill={'currentColor'} stroke={'none'} />
                                <circle cx={'14.8'} cy={'7.5'} r={'1.15'} fill={'currentColor'} stroke={'none'} />
                            </svg>
                        :
                        typeof icon === 'string' && icon.length > 0 ?
                            <Icon className={styles['icon']} name={selected ? icon : `${icon}-outline`} />
                            :
                            null
            }
            {
                typeof label === 'string' && label.length > 0 ?
                    <div className={styles['label']}>{label}</div>
                    :
                    null
            }
        </Link>
    );
};

NavTabButton.propTypes = {
    className: PropTypes.string,
    logo: PropTypes.string,
    icon: PropTypes.string,
    label: PropTypes.string,
    href: PropTypes.string,
    selected: PropTypes.bool,
    onClick: PropTypes.func
};

module.exports = NavTabButton;
